"use client";

import { type FormEvent, useState } from "react";
import { normalizarCpfCompleto } from "~/lib/cpf";
import { normalizarBusca } from "~/lib/texto";
import { api } from "~/trpc/react";

export function useBuscaAluno(semestreId: string | undefined) {
	const [busca, setBusca] = useState("");
	const consulta = api.aluno.buscarPorCpf.useMutation({ gcTime: 0 });
	const porCpf = /^[\d.\s-]+$/.test(busca) && /\d/.test(busca);
	const cpf = porCpf ? normalizarCpfCompleto(busca) : null;
	const consultaDoSemestre = consulta.variables?.semestreId === semestreId;

	function alterarBusca(valor: string) {
		consulta.reset();
		setBusca(valor);
	}

	function buscarCpf(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (cpf && semestreId && !consulta.isPending)
			consulta.mutate({ cpf, semestreId });
	}

	return {
		busca,
		alterarBusca,
		buscarCpf,
		porCpf,
		nome: porCpf ? "" : normalizarBusca(busca),
		alunoId: porCpf && consultaDoSemestre ? consulta.data : undefined,
		podeBuscarCpf: Boolean(cpf && semestreId) && !consulta.isPending,
		mensagem: porCpf
			? consultaDoSemestre && consulta.isPending
				? "Buscando aluno…"
				: consultaDoSemestre && consulta.isError
					? "Não foi possível buscar pelo CPF. Tente novamente."
					: !cpf
						? "Informe os 11 dígitos do CPF."
						: null
			: null,
	};
}
