import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import styled from 'styled-components'
import { Button } from './Button'
import { Input } from './Campo'

// Campo de senha com o botão "Mostrar senha".
export function CampoSenha(props: ComponentProps<typeof Input>) {
  const [visivel, setVisivel] = useState(false)
  return (
    <Caixa>
      <Input {...props} type={visivel ? 'text' : 'password'} />
      <Button
        $variante="fantasma"
        $tamanho="icone"
        aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visivel}
        onClick={() => setVisivel((v) => !v)}
      >
        {visivel ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </Button>
    </Caixa>
  )
}

const Caixa = styled.div`
  position: relative;
  input { padding-right: 2.75rem; }
  button { position: absolute; right: 0.1875rem; top: 50%; transform: translateY(-50%); }
`
