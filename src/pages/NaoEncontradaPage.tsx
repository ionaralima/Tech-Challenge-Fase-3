import { MapPinOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LinkTexto, Pagina } from '../components/ui/basicos'
import { Vazio } from '../components/ui/Estados'
import { useTitulo } from '../hooks/useTitulo'

export function NaoEncontradaPage() {
  useTitulo('Página não encontrada')
  return (
    <Pagina $largura="leitura">
      <Vazio icone={MapPinOff} titulo="Página não encontrada." descricao="O endereço pode estar incorreto ou a página foi removida.">
        <LinkTexto as={Link} to="/">
          Ir para a lista de posts
        </LinkTexto>
      </Vazio>
    </Pagina>
  )
}
