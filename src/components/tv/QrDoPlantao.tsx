"use client";

// QR do plantão do ImpulCCE, fixo no canto da TV (nov/2026). Quem chega e quem
// sai da sede escaneia este QR; o link muda a cada 30 s, então uma foto mandada
// no grupo não serve para marcar presença de casa.
//
// O QR não é desenhado aqui: é a página /tv/qr do ImpulCCE num iframe, que já
// busca o link, troca na virada e mostra o erro se a chave estiver errada.
// Assim a regra do plantão fica toda no ImpulCCE.
//
// A chave da TV vem da URL que só a TV abre (`/tv?plantao=<chave>`), e não de
// variável de ambiente: o /tv é aberto sem login, e qualquer valor no bundle ou
// numa rota deste dashboard seria um QR válido para quem tivesse o link. Sem
// `?plantao=`, nada aparece e a TV fica como antes.
//
// Fica acima do rodapé, não por cima: no canto direito do rodapé estão a pausa
// e os pontos das telas. Comemoração e faixa de lead passam por cima do QR.

import { useEffect, useState } from "react";

import { COR } from "@/components/tv/formato";

const IMPULCCE_URL = "https://impulcce.vercel.app";
const LARGURA = 260;
const ALTURA = 310;

export function QrDoPlantao() {
	const [chave, setChave] = useState<string | null>(null);
	// Só no cliente: a URL da TV não existe no servidor.
	useEffect(() => {
		const id = setTimeout(() => setChave(new URLSearchParams(window.location.search).get("plantao")), 0);
		return () => clearTimeout(id);
	}, []);
	if (!chave) return null;
	return (
		<div
			style={{
				position: "absolute",
				right: 64,
				bottom: 96,
				background: "#FFFFFF",
				borderRadius: 18,
				padding: 8,
				boxShadow: "0 2px 24px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.04)",
				border: `1px solid ${COR.linha}`,
			}}
		>
			<iframe
				src={`${IMPULCCE_URL}/tv/qr?chave=${encodeURIComponent(chave)}`}
				title="QR do plantão"
				width={LARGURA}
				height={ALTURA}
				style={{ border: "none", display: "block", borderRadius: 12 }}
			/>
		</div>
	);
}
