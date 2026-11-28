"use client";

// QR do plantão do ImpulCCE, fixo no canto da TV (nov/2026). Quem chega e quem
// sai da sede escaneia este QR; o link muda a cada 30 s, então uma foto mandada
// no grupo não serve para marcar presença de casa.
//
// O QR não é desenhado aqui: é a página /tv/qr do ImpulCCE num iframe, que já
// busca o link, troca na virada e mostra o erro se a chave estiver errada.
// Assim a regra do plantão fica toda no ImpulCCE. `&compacto` tira a legenda e
// o respiro de lá: com 70–150 px, só o QR cabe.
//
// A chave da TV vem da URL que só a TV abre (`/tv?plantao=<chave>`), e não de
// variável de ambiente: o /tv é aberto sem login, e qualquer valor no bundle ou
// numa rota deste dashboard seria um QR válido para quem tivesse o link. Sem
// `?plantao=`, nada aparece e a TV fica como antes.
//
// Tamanho por tela (28/11/2026): a primeira versão, de 276 px acima do rodapé,
// cobria texto (o fim da lista do ranking, os marcos do outbound). Agora o
// cartão desce até 20 px dentro do rodapé — a pausa e os pontos começam
// abaixo disso — e cada tela tem o lado que cabe no vão do canto sem encostar
// em texto, medido nas telas de produção. Se uma tela mudar de layout, o lado
// dela aqui precisa ser medido de novo. Comemoração e faixa de lead passam por
// cima do QR.

import { useEffect, useState } from "react";

import type { TelaTv } from "@/lib/tv";
import { COR } from "@/components/tv/formato";

const IMPULCCE_URL = "https://impulcce.vercel.app";

/** Lado do cartão (com borda e respiro), em px do canvas de 1920×1080. */
const LADO: Record<TelaTv, number> = {
	metas: 150,
	// Abaixo do texto da última coordenação, que pode chegar perto da margem.
	coordenacoes: 100,
	funil: 150,
	// A lista vai até a margem direita; sobra o canto da tira de contexto.
	"ranking-gestao": 110,
	"ranking-historico": 110,
	fechados: 130,
	entregas: 130,
	indicacoes: 150,
	// Abaixo de "Diagnósticos realizados", o rótulo mais comprido dos marcos.
	outbound: 150,
};
const LADO_SEM_TELA = 110;
const MENOR_LADO = 72;
const RESPIRO = 6;

/**
 * Indicações: a lista fica centrada na altura e cresce com o número de
 * pessoas (até 10 linhas de 68 px + 8 de vão, em IndicacoesTv). O fim dela fica
 * em ~561 + 38n no canvas; o cartão vai até 1020.
 */
function ladoIndicacoes(pessoas: number) {
	const linhas = Math.min(pessoas, 10);
	return Math.max(MENOR_LADO, Math.min(LADO.indicacoes, 1020 - (561 + 38 * linhas) - 12));
}

export function QrDoPlantao({ tela, pessoasNasIndicacoes = 0 }: { tela?: TelaTv; pessoasNasIndicacoes?: number }) {
	const [chave, setChave] = useState<string | null>(null);
	// Só no cliente: a URL da TV não existe no servidor.
	useEffect(() => {
		const id = setTimeout(() => setChave(new URLSearchParams(window.location.search).get("plantao")), 0);
		return () => clearTimeout(id);
	}, []);
	if (!chave) return null;
	const lado = !tela ? LADO_SEM_TELA : tela === "indicacoes" ? ladoIndicacoes(pessoasNasIndicacoes) : LADO[tela];
	return (
		<div
			style={{
				position: "absolute",
				right: 64,
				bottom: 60,
				width: lado,
				height: lado,
				boxSizing: "border-box",
				background: "#FFFFFF",
				borderRadius: 12,
				padding: RESPIRO,
				boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
				border: `1px solid ${COR.linha}`,
				transition: "width 0.4s ease, height 0.4s ease",
			}}
		>
			<iframe
				src={`${IMPULCCE_URL}/tv/qr?chave=${encodeURIComponent(chave)}&compacto`}
				title="QR do plantão"
				style={{ border: "none", display: "block", width: "100%", height: "100%" }}
			/>
		</div>
	);
}
