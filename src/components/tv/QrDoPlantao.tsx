"use client";

// QR do plantão do ImpulCCE, fixo no canto da TV (nov/2026). Quem chega e quem
// sai da sede escaneia este QR; o link muda a cada 30 s, então uma foto mandada
// no grupo não serve para marcar presença de casa.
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
// Posição e tamanho (28/11/2026, terceira versão):
// - 1ª, 276×326 acima do rodapé: cobria texto (fim do ranking, marcos do outbound).
// - 2ª, 72–150 px sem entrar no rodapé: pequeno demais.
// - Agora o cartão vai até o pé da tela, por cima da pausa e dos pontos (não
//   são texto; as setas e o espaço continuam funcionando), e cada tela tem o
//   maior tamanho que cabe no vão do canto sem encostar em texto, medido nas
//   telas de produção. Se uma tela mudar de layout, remedir o tamanho dela.
// - É `fixed` no canto da JANELA, fora do canvas: em tela cheia 16:9 dá no
//   mesmo; numa tela mais alta que 16:9 ele desce para a faixa que sobra
//   embaixo do canvas, em vez de ficar preso no rodapé.
// Some durante a comemoração de contrato, que toma a tela inteira.

import { useEffect, useState } from "react";

import type { TelaTv } from "@/lib/tv";
import { COR } from "@/components/tv/formato";

const IMPULCCE_URL = "https://impulcce.vercel.app";

/** Altura do cartão (com a legenda), em px do canvas de 1920×1080. */
const ALTURA: Record<TelaTv, number> = {
	metas: 250,
	funil: 240,
	// Abaixo do texto da última coordenação.
	coordenacoes: 150,
	// A lista vai até a margem direita; sobra a tira de contexto e o rodapé.
	"ranking-gestao": 168,
	"ranking-historico": 168,
	// Abaixo dos cartões dos anteriores.
	fechados: 190,
	entregas: 190,
	indicacoes: 250,
	// Abaixo de "Diagnósticos realizados", o rótulo mais comprido dos marcos.
	outbound: 208,
};
const ALTURA_SEM_TELA = 168;
const MENOR_ALTURA = 110;
const LEGENDA = 26;
const RESPIRO = 6;
const PE = 8;

/** px do canvas → vw: o canvas é 1920 de largura escalado para a janela. */
const vw = (px: number) => `${(px * 100) / 1920}vw`;

/**
 * Indicações: a lista fica centrada na altura e cresce com o número de
 * pessoas (até 10 linhas de 68 px + 8 de vão, em IndicacoesTv). O fim dela fica
 * em ~561 + 38n no canvas.
 */
function alturaIndicacoes(pessoas: number) {
	const linhas = Math.min(pessoas, 10);
	return Math.max(MENOR_ALTURA, Math.min(ALTURA.indicacoes, 1080 - PE - (561 + 38 * linhas) - 10));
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
				right: vw(64),
				bottom: vw(PE),
				width: vw(largura),
				height: vw(altura),
				boxSizing: "border-box",
				display: escondido ? "none" : "flex",
				flexDirection: "column",
				background: "#FFFFFF",
				borderRadius: vw(12),
				padding: vw(RESPIRO),
				boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
				border: `1px solid ${COR.linha}`,
				transition: "width 0.4s ease, height 0.4s ease",
			}}
		>
			<span style={{ height: vw(LEGENDA - RESPIRO), display: "flex", alignItems: "center", justifyContent: "center", fontSize: vw(15), fontWeight: 600, color: COR.secundario, whiteSpace: "nowrap" }}>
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
