// Termos de uso e privacidade (só texto)
import { ArrowLeft } from 'lucide-react'
import { useVoltar } from '../lib/useVoltar'

export default function Termos() {
  const voltar = useVoltar('/')
  return (
    <div className="app tela-cheia">
      <header className="barra-voltar">
        <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
        <h1>Termos e privacidade</h1>
        <span />
      </header>
      <article className="conteudo texto-longo">
        <section className="cartao bloco destaque-seguranca">
          <h3>O Freshly organiza prazos. Ele não avalia se um alimento está bom para comer.</h3>
          <p>As datas e avisos do app são lembretes. Bactérias perigosas não têm cheiro nem gosto: na dúvida, jogue fora. Alimento que passou do prazo não deve ser consumido.</p>
        </section>

        <section className="cartao bloco">
          <h3>O que o app guarda</h3>
          <p>Os dados da sua conta (nome e e-mail) e os alimentos que você cadastra: nome, quantidade, local, validade, preço e se foram consumidos ou descartados. Os dados ficam no Supabase, protegidos para que só a sua conta veja os seus alimentos. No modo demonstração, tudo fica só neste aparelho.</p>
          <p>Não vendemos nem compartilhamos seus dados.</p>
        </section>

        <section className="cartao bloco">
          <h3>Seus direitos (LGPD)</h3>
          <p>Você pode pedir uma cópia dos seus dados ou a exclusão da conta a qualquer momento, pelo contato abaixo. Ao excluir a conta, todos os seus alimentos são apagados junto.</p>
        </section>

        <section className="cartao bloco">
          <h3>De onde vêm os prazos</h3>
          <p>Os atalhos de validade são sugestões. Sempre que houver data impressa na embalagem, use a data da embalagem.</p>
        </section>

        <section className="cartao bloco">
          <h3>Contato</h3>
          <p>Equipe Freshly: Isabele, Vitor Hugo, Christyan e Julia. Fale com a equipe pelo repositório do projeto no GitHub.</p>
        </section>
      </article>
    </div>
  )
}
