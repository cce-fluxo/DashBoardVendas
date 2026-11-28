"use client";

// QR do plantão do ImpulCCE, fixo na TV (nov/2026). Quem chega e quem sai da
// sede escaneia este QR; o link muda a cada 30 s, então uma foto mandada no
// grupo não serve para marcar presença de casa.
//
// O QR não é desenhado aqui: é a página /tv/qr do ImpulCCE num iframe, que já
// busca o link, troca na virada e mostra o erro se a chave estiver errada.
// Assim a regra do plantão fica toda no ImpulCCE. `&compacto` tira a legenda e
// o respiro de lá, para o QR ocupar o cartão inteiro; a legenda fica aqui.
//
// A chave da TV vem da URL que só a TV abre (`/tv?plantao=<chave>`), e não de
// variável de ambiente: o /tv é aberto sem login, e qualquer valor no bundle ou
// numa rota deste dashboard seria um QR válido para quem tivesse o link. Sem
// `?plantao=`, nada aparece e a TV fica como antes.
//
// Posição (28/11/2026): no alto, centralizado, começando no cabeçalho — o meio
// do cabeçalho e o meio do topo de toda tela são vazios (título à esquerda,
// número à direita). O canto de baixo foi tentado antes: ou cobria texto, ou
// ficava pequeno demais. Cada tela tem a maior altura que cabe até o primeiro
// texto ou bloco do meio dela, medida nas telas de produção; se uma tela mudar
// de layout, remedir a altura dela aqui.
// Some durante a faixa de lead novo (desce no topo, onde o QR fica) e durante
// a comemoração de contrato (toma a tela inteira).

import { useEffect, useState } from "react";

import type { TelaTv } from "@/lib/tv";
import { COR } from "@/components/tv/formato";

const IMPULCCE_URL = "https://impulcce.vercel.app";

/** Altura do cartão (com a legenda), em px do canvas de 1920×1080. */
const ALTURA: Record<TelaTv, number> = {
	// Até o cartão "Evolução de faturamento", que começa no meio da tela.
	metas: 174,
	// Até a primeira linha; os títulos das colunas ficam dos lados.
	coordenacoes: 230,
	// Até o topo do funil.
	funil: 285,
	// Até a foto do 1º lugar no pódio.
	"ranking-gestao": 218,
	"ranking-historico": 224,
	// Até o painel do último contrato / da última entrega.
	fechados: 218,
	entregas: 218,
	indicacoes: 300,
	// Até o "VS"; a linha que divide os times passa por trás.
	outbound: 300,
};
const ALTURA_SEM_TELA = 174;
const MENOR_ALTURA = 120;
const LEGENDA = 30;
const RESPIRO = 8;
const TOPO = 12;

/** px do canvas → vw: o canvas é 1920 de largura escalado para a janela. */
const vw = (px: number) => `${(px * 100) / 1920}vw`;

/**
 * Indicações: a lista fica centrada na altura e cresce com o número de
 * pessoas (até 10 linhas, em IndicacoesTv); o título "quem mais indicou"
 * começa em ~519 − 38n no canvas. Com a lista cheia, o QR encolhe.
 */
function alturaIndicacoes(pessoas: number) {
	const linhas = Math.min(pessoas, 10);
	return Math.max(MENOR_ALTURA, Math.min(ALTURA.indicacoes, 519 - 38 * linhas - 8 - TOPO));
}

export function QrDoPlantao({
	tela,
	pessoasNasIndicacoes = 0,
	escondido = false,
}: {
	tela?: TelaTv;
	pessoasNasIndicacoes?: number;
	escondido?: boolean;
}) {
	const [chave, setChave] = useState<string | null>(null);
	// Só no cliente: a URL da TV não existe no servidor.
	useEffect(() => {
		const id = setTimeout(() => setChave(new URLSearchParams(window.location.search).get("plantao")), 0);
		return () => clearTimeout(id);
	}, []);
	if (!chave) return null;
	const altura = !tela ? ALTURA_SEM_TELA : tela === "indicacoes" ? alturaIndicacoes(pessoasNasIndicacoes) : ALTURA[tela];
	const largura = altura - LEGENDA;
	return (
		<div
			style={{
				position: "fixed",
				top: vw(TOPO),
				left: "50%",
				transform: "translateX(-50%)",
				width: vw(largura),
				height: vw(altura),
				boxSizing: "border-box",
				display: escondido ? "none" : "flex",
				flexDirection: "column",
				background: "#FFFFFF",
				borderRadius: vw(14),
				padding: vw(RESPIRO),
				paddingTop: 0,
				boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
				border: `1px solid ${COR.linha}`,
				transition: "width 0.4s ease, height 0.4s ease",
			}}
		>
			<span style={{ height: vw(LEGENDA), flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: vw(17), fontWeight: 600, color: COR.secundario, whiteSpace: "nowrap" }}>
				QR do plantão
			</span>
			<iframe
				src={`${IMPULCCE_URL}/tv/qr?chave=${encodeURIComponent(chave)}&compacto`}
				title="QR do plantão"
				style={{ border: "none", display: "block", width: "100%", flex: 1, minHeight: 0 }}
			/>
		</div>
	);
}
