// Blocos no formato da lista que pulsam enquanto os dados chegam
export default function Esqueleto({ linhas = 4 }) {
  return (
    <div className="esqueleto" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="esqueleto-linha">
          <span className="esqueleto-icone" />
          <span className="esqueleto-textos"><span /><span /></span>
        </div>
      ))}
    </div>
  )
}
