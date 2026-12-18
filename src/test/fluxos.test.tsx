// Testes de ponta a ponta da interface, com a API simulada (msw/node) respondendo ao contrato.
import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { logarComo, renderizar } from './renderizar'

describe('Lista e busca de posts (US001, US002)', () => {
  it('mostra os posts mais recentes primeiro, com autor e resumo', async () => {
    renderizar('/')
    const links = await screen.findAllByRole('link', { name: /fotossíntese|frações|leitura do mês/i })
    expect(links[0]).toHaveTextContent('Fotossíntese')
    expect(links[0]).toHaveTextContent('Ana Souza')
  })

  it('busca sem diferenciar acentos e mostra a contagem', async () => {
    const { usuario } = renderizar('/')
    await screen.findByText(/Fotossíntese/)
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar posts' }), 'fracoes')
    expect(await screen.findByText('1 post encontrado para “fracoes”')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Revisão para a prova de frações/ })).toBeInTheDocument()
  })

  it('mostra o estado sem resultado e limpa a busca', async () => {
    const { usuario } = renderizar('/?busca=dinossauro')
    expect(await screen.findByText('Nenhum post encontrado para “dinossauro”')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(await screen.findByText(/Fotossíntese/)).toBeInTheDocument()
  })
})

describe('Leitura e comentários (US003, US004)', () => {
  it('visitante lê o post e é convidado a entrar para comentar', async () => {
    const { usuario } = renderizar('/')
    await usuario.click(await screen.findByRole('link', { name: /Fotossíntese/ }))
    expect(await screen.findByRole('heading', { level: 1, name: /Fotossíntese/ })).toBeInTheDocument()
    expect(await screen.findByText('Entre para comentar')).toBeInTheDocument()
    expect(screen.queryByLabelText('Seu comentário')).not.toBeInTheDocument()
  })

  it('aluno autenticado comenta com o próprio nome', async () => {
    await logarComo('ALUNO', 'bia.carvalho')
    const { usuario } = renderizar('/')
    await usuario.click(await screen.findByRole('link', { name: /Revisão para a prova/ }))
    const campo = await screen.findByLabelText('Seu comentário')
    expect(screen.getByText(/Comentando como/)).toHaveTextContent('Comentando como Beatriz Carvalho · Aluno')

    await usuario.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(screen.getByText('Escreva o comentário.')).toBeInTheDocument()
    expect(campo).toHaveFocus()

    await usuario.type(campo, 'Obrigada pela revisão!')
    await usuario.click(screen.getByRole('button', { name: 'Comentar' }))
    const lista = await screen.findByRole('list')
    await waitFor(() => expect(within(lista).getAllByRole('listitem')).toHaveLength(2))
    expect(within(lista).getByText('Obrigada pela revisão!')).toBeInTheDocument()
    expect(screen.getByText('Comentário publicado.')).toBeInTheDocument()
  })
})

describe('Login (US005, US032) e rotas protegidas (US006)', () => {
  it('sem sessão, /admin leva ao login e volta para a administração', async () => {
    const { usuario, router } = renderizar('/admin')
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(router.state.location.search).toContain('next=%2Fadmin')
    expect(screen.getByRole('radio', { name: 'Professor' })).toBeChecked()

    await usuario.type(screen.getByLabelText('Login'), 'ana.souza')
    await usuario.type(screen.getByLabelText('Senha'), 'Aula2026')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('heading', { name: 'Administração de posts' })).toBeInTheDocument()
  })

  it('credencial errada mostra mensagem genérica e limpa a senha', async () => {
    const { usuario } = renderizar('/login')
    await usuario.type(screen.getByLabelText('Login'), 'ana.souza')
    await usuario.type(screen.getByLabelText('Senha'), 'errada')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Login ou senha inválidos.')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveValue('')
  })

  it('conta de aluno com perfil Professor: avisa para conferir o perfil e entra após trocar', async () => {
    const { usuario } = renderizar('/login')
    await usuario.type(screen.getByLabelText('Login'), 'bia.carvalho')
    await usuario.type(screen.getByLabelText('Senha'), 'Aula2026')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText(/Você está entrando como Professor/)).toBeInTheDocument()

    await usuario.click(screen.getByRole('radio', { name: 'Aluno' }))
    expect(screen.queryByText(/Você está entrando como/)).not.toBeInTheDocument()
    await usuario.type(screen.getByLabelText('Senha'), 'Aula2026')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('heading', { name: 'Posts das aulas' })).toBeInTheDocument()
  })

  it('vindo de um post, o perfil Aluno já vem marcado', async () => {
    renderizar('/login?next=%2Fpost%2Fqualquer')
    expect(await screen.findByRole('radio', { name: 'Aluno' })).toBeChecked()
  })

  it('aluno não acessa a administração', async () => {
    await logarComo('ALUNO', 'bia.carvalho')
    renderizar('/admin')
    expect(await screen.findByText('Seu perfil não tem acesso a esta página.')).toBeInTheDocument()
  })

  it('rota desconhecida mostra a página não encontrada', async () => {
    renderizar('/nao-existe')
    expect(await screen.findByText('Página não encontrada.')).toBeInTheDocument()
  })
})

describe('Menu', () => {
  it('destaca a página atual', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    renderizar('/admin')
    await screen.findByText('14 posts publicados')
    const ativo = getComputedStyle(screen.getByRole('link', { name: 'Administração' })).backgroundColor
    const inativo = getComputedStyle(screen.getByRole('link', { name: 'Posts' })).backgroundColor
    expect(ativo).not.toBe(inativo)
  })
})

describe('Administração de posts (US010 a US013)', () => {
  it('valida, publica e mostra o post novo', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    const { usuario } = renderizar('/admin/novo')
    expect(await screen.findByLabelText('Autor')).toHaveValue('Ana Souza')

    await usuario.click(screen.getByRole('button', { name: 'Publicar post' }))
    expect(screen.getByText('Informe o título.')).toBeInTheDocument()
    expect(screen.getByLabelText('Título')).toHaveFocus()

    await usuario.type(screen.getByLabelText('Título'), 'Aula de vulcões')
    await usuario.type(screen.getByLabelText('Conteúdo'), 'Hoje estudamos os tipos de vulcão.')
    await usuario.click(screen.getByRole('button', { name: 'Publicar post' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Aula de vulcões' })).toBeInTheDocument()
    expect(screen.getByText('Post publicado.')).toBeInTheDocument()
  })

  it('edita um post existente', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    const { usuario } = renderizar('/admin')
    await usuario.click(await screen.findByRole('link', { name: /Editar “Fotossíntese/ }))
    const titulo = await screen.findByLabelText('Título')
    expect(titulo).toHaveValue('Fotossíntese: como as plantas transformam luz em energia')
    await usuario.clear(titulo)
    await usuario.type(titulo, 'Fotossíntese (revisado)')
    await usuario.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Fotossíntese (revisado)' })).toBeInTheDocument()
  })

  it('pede confirmação antes de sair com alterações', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    const { usuario } = renderizar('/admin/novo')
    await usuario.type(await screen.findByLabelText('Título'), 'Rascunho')
    await usuario.click(screen.getByRole('link', { name: 'Cancelar' }))
    expect(await screen.findByRole('heading', { name: 'Descartar alterações?' })).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(await screen.findByRole('heading', { name: 'Administração de posts' })).toBeInTheDocument()
  })

  it('exclui um post após confirmar', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    const { usuario } = renderizar('/admin')
    expect(await screen.findByText('14 posts publicados')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: /Excluir “Fotossíntese/ }))
    await usuario.click(await screen.findByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('13 posts publicados')).toBeInTheDocument()
    expect(screen.getByText('Post excluído.')).toBeInTheDocument()
  })

  it('sessão expirada ao salvar leva ao login e devolve o texto depois', async () => {
    await logarComo('PROFESSOR', 'ana.souza')
    const { usuario } = renderizar('/admin/novo')
    await usuario.type(await screen.findByLabelText('Título'), 'Texto importante')
    await usuario.type(screen.getByLabelText('Conteúdo'), 'Não posso perder isto.')
    localStorage.setItem('mural-da-turma:sessao', JSON.stringify({ token: 'invalido', expiraEm: '2999-01-01T00:00:00Z', usuario: { id: 'x', nome: 'Ana Souza', login: 'ana.souza', perfil: 'PROFESSOR' } }))
    await usuario.click(screen.getByRole('button', { name: 'Publicar post' }))

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    await usuario.type(screen.getByLabelText('Login'), 'ana.souza')
    await usuario.type(screen.getByLabelText('Senha'), 'Aula2026')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Recuperamos o texto que você estava escrevendo.')).toBeInTheDocument()
    expect(screen.getByLabelText('Título')).toHaveValue('Texto importante')
  })
})
