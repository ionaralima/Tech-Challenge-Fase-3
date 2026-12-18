// Login de administrador e gestão de professores e alunos (US027 a US031).
import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { api } from '../api'
import { server } from '../mocks/server'
import { destinoAposLogin } from '../utils/acesso'
import { validarUsuario } from '../utils/validarUsuario'
import { logarComo, renderizar } from './renderizar'

const comoAdmin = () => logarComo('ADMINISTRADOR', 'admin', 'Admin2026')
const menu = () => within(screen.getByRole('navigation', { name: 'Principal' })).getAllByRole('link').map((a) => a.textContent)

async function preencher(usuario: UserEvent, dados: { nome?: string; login?: string; senha?: string }) {
  const campos = { nome: 'Nome', login: 'Login', senha: /^(Senha|Nova senha)/ }
  for (const [campo, valor] of Object.entries(dados)) {
    const el = screen.getByLabelText(campos[campo as keyof typeof campos])
    await usuario.clear(el)
    await usuario.type(el, valor)
  }
}

describe('Administrador pela interface (US027)', () => {
  it('entra, cai em Professores e vê o menu do perfil', async () => {
    const { usuario } = renderizar('/login')
    await usuario.click(screen.getByRole('radio', { name: 'Administrador' }))
    await usuario.type(screen.getByLabelText('Login'), 'admin')
    await usuario.type(screen.getByLabelText('Senha'), 'Admin2026')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Professores' })).toBeInTheDocument()
    expect(menu()).toEqual(['Posts', 'Professores', 'Alunos'])
  })

  it('não acessa a administração de posts', async () => {
    await comoAdmin()
    renderizar('/admin')
    expect(await screen.findByText('Seu perfil não tem acesso a esta página.')).toBeInTheDocument()
  })

  it('professor vê Alunos no menu, mas não acessa Professores', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    renderizar('/professores')
    expect(await screen.findByText('Seu perfil não tem acesso a esta página.')).toBeInTheDocument()
    expect(menu()).toEqual(['Posts', 'Administração', 'Novo post', 'Alunos'])
  })

  it('só volta à página pedida quando o perfil tem acesso a ela', () => {
    expect(destinoAposLogin('/professores', 'ADMINISTRADOR')).toBe('/professores')
    expect(destinoAposLogin('/professores', 'PROFESSOR')).toBe('/admin')
    expect(destinoAposLogin('/admin/editar/1', 'ALUNO')).toBe('/')
    expect(destinoAposLogin('/post/1', 'ALUNO')).toBe('/post/1')
    expect(destinoAposLogin('//outro.site', 'ALUNO')).toBe('/')
  })
})

describe('Consultar (US028)', () => {
  it('filtra por login, mostra o estado sem resultado e limpa o filtro', async () => {
    await comoAdmin()
    const { usuario } = renderizar('/professores')
    expect(await screen.findByText('4 cadastros')).toBeInTheDocument()
    const filtro = screen.getByRole('searchbox', { name: 'Filtrar por login' })
    await usuario.type(filtro, 'BRUNO')
    expect(await screen.findByText('1 cadastro')).toBeInTheDocument()
    expect(screen.getByText('Bruno Lima')).toBeInTheDocument()

    await usuario.clear(filtro)
    await usuario.type(filtro, 'zzz')
    expect(await screen.findByText('Nenhum professor encontrado com o login “zzz”')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Limpar filtro' }))
    expect(await screen.findByText('4 cadastros')).toBeInTheDocument()
  })

  it('pagina a lista e o filtro volta à página 1', async () => {
    const { token } = await comoAdmin()
    for (let i = 10; i < 20; i++) await api.criarUsuario(token, 'alunos', { nome: `Aluno ${i}`, login: `aluno.${i}`, senha: 'Teste1234' })
    const { usuario } = renderizar('/alunos')
    expect(await screen.findByText('12 cadastros')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Página 2' }))
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Editar/ })).toHaveLength(2))
    await usuario.type(screen.getByRole('searchbox'), 'aluno.1')
    expect(await screen.findByText('10 cadastros')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Editar/ })).toHaveLength(10)
  })

  it('falha mostra "Tentar novamente" e não encerra a sessão', async () => {
    await comoAdmin()
    server.use(http.get('http://api.teste/professores', () => HttpResponse.error(), { once: true }))
    const { usuario } = renderizar('/professores')
    await usuario.click(await screen.findByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('4 cadastros')).toBeInTheDocument()
  })
})

describe('Cadastrar (US029)', () => {
  it('professor cadastra um aluno, que já consegue entrar', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    const { usuario } = renderizar('/alunos')
    await usuario.click(await screen.findByRole('button', { name: 'Novo aluno' }))
    await preencher(usuario, { nome: 'Davi Alves', login: 'davi.alves', senha: 'Teste1234' })
    await usuario.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(await screen.findByText('Davi Alves')).toBeInTheDocument()
    expect(screen.getByText('Aluno cadastrado.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await expect(api.autenticar('ALUNO', 'davi.alves', 'Teste1234')).resolves.toMatchObject({ usuario: { nome: 'Davi Alves', perfil: 'ALUNO' } })
  })

  it('valida os campos e trata login em uso, mantendo o que foi digitado', async () => {
    await comoAdmin()
    const { usuario } = renderizar('/professores')
    await usuario.click(await screen.findByRole('button', { name: 'Novo professor' }))
    await usuario.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(screen.getByText('Informe o nome.')).toBeInTheDocument()
    expect(screen.getByText('Informe o login.')).toBeInTheDocument()
    expect(screen.getByText('Informe a senha.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toHaveFocus()

    await preencher(usuario, { nome: 'Outra Ana', login: 'Ana.Souza', senha: 'Teste1234' })
    await usuario.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(await screen.findByText('Este login já está em uso.')).toBeInTheDocument()
    expect(screen.getByLabelText('Login')).toHaveFocus()
    expect(screen.getByLabelText('Nome')).toHaveValue('Outra Ana')
  })

  it('cancelar descarta os dados sem cadastrar', async () => {
    await comoAdmin()
    const { usuario } = renderizar('/professores')
    await usuario.click(await screen.findByRole('button', { name: 'Novo professor' }))
    await preencher(usuario, { nome: 'Fulano' })
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Novo professor' }))
    expect(screen.getByLabelText('Nome')).toHaveValue('')
  })

  it.each([
    ['curta1', false],
    ['somenteletras', false],
    ['12345678', false],
    ['Teste1234', true],
  ])('regra da senha: %s', (senha, valida) => {
    expect(!validarUsuario({ nome: 'Ana', login: 'ana', senha }, { exigirSenha: true }).senha).toBe(valida)
  })
})

describe('Editar (US030)', () => {
  it('altera o nome sem mexer na senha', async () => {
    await comoAdmin()
    const { usuario } = renderizar('/professores')
    await usuario.click(await screen.findByRole('button', { name: 'Editar Bruno Lima' }))
    expect(screen.getByLabelText('Login')).toHaveValue('bruno.lima')
    expect(screen.getByLabelText(/Nova senha/)).toHaveValue('')
    await preencher(usuario, { nome: 'Bruno Lima Neto' })
    await usuario.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(await screen.findByText('Bruno Lima Neto')).toBeInTheDocument()
    expect(screen.getByText('Alterações salvas.')).toBeInTheDocument()
    await expect(api.autenticar('PROFESSOR', 'bruno.lima', 'Aula2026')).resolves.toBeTruthy()
  })

  it('redefine a senha: a nova vale e a antiga não', async () => {
    await comoAdmin()
    const { usuario } = renderizar('/alunos')
    await usuario.click(await screen.findByRole('button', { name: 'Editar Beatriz Carvalho' }))
    await preencher(usuario, { senha: 'NovaSenha1' })
    await usuario.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    await screen.findByText('Alterações salvas.')
    await expect(api.autenticar('ALUNO', 'bia.carvalho', 'NovaSenha1')).resolves.toBeTruthy()
    await expect(api.autenticar('ALUNO', 'bia.carvalho', 'Aula2026')).rejects.toMatchObject({ status: 401 })
  })

  it('avisa quando o cadastro já não existe', async () => {
    const { token } = await comoAdmin()
    const { usuario } = renderizar('/alunos')
    await usuario.click(await screen.findByRole('button', { name: 'Editar Caio Fernandes' }))
    const { itens } = await api.listarUsuarios(token, 'alunos', { login: 'caio' })
    await api.excluirUsuario(token, 'alunos', itens[0].id)
    await usuario.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(await screen.findByText('Este cadastro não existe mais.')).toBeInTheDocument()
  })
})

describe('Excluir (US031)', () => {
  it('exclui o professor, mantém os posts e encerra o acesso', async () => {
    await comoAdmin()
    const { usuario } = renderizar('/professores')
    await usuario.click(await screen.findByRole('button', { name: 'Excluir Ana Souza' }))
    expect(screen.getByText(/continuarão disponíveis/)).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('3 cadastros')).toBeInTheDocument()
    expect(screen.getByText('Ana Souza foi excluído.')).toBeInTheDocument()
    await expect(api.autenticar('PROFESSOR', 'ana.souza', 'Aula2026')).rejects.toMatchObject({ status: 401 })
    expect((await api.listarPosts({ busca: 'Ana Souza' })).total).toBeGreaterThan(0)
  })

  it('falha mantém o cadastro e mostra o erro na janela', async () => {
    await comoAdmin()
    server.use(http.delete('http://api.teste/alunos/:id', () => HttpResponse.error()))
    const { usuario } = renderizar('/alunos')
    await usuario.click(await screen.findByRole('button', { name: 'Excluir Caio Fernandes' }))
    await usuario.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Não foi possível excluir. Tente novamente.')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByText('Caio Fernandes')).toBeInTheDocument()
  })
})
