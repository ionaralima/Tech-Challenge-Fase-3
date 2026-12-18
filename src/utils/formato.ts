// Datas chegam em UTC (ISO 8601) e são exibidas no horário de Brasília (RN020).
const fmtData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' })
const fmtDataHora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export const data = (iso: string) => fmtData.format(new Date(iso))
export const dataHora = (iso: string) => fmtDataHora.format(new Date(iso)).replace(',', ' às')
export const numero = (n: number) => n.toLocaleString('pt-BR')
