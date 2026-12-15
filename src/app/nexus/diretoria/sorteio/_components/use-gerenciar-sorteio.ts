"use client";
import { useState, type FormEvent } from "react";
import { normalizarCpfCompleto } from "~/lib/cpf";
import { normalizarBusca } from "~/lib/texto";
import { api } from "~/trpc/react";
import type { Candidato } from "./suporte";
import { usePlanilhaInscricoes } from "./use-planilha-inscricoes";

export function useGerenciarSorteio() {
	const utils = api.useUtils();
	const { data: semestres, isLoading: carregandoSemestres } =
		api.diretoria.semestres.list.useQuery();
	const [semestreId, setSemestreId] = useState("");
	const semestreSelecionado =
		semestres?.find((semestre) => semestre.id === semestreId) ??
		semestres?.find((semestre) => semestre.ativo) ??
		semestres?.[0];
	const { data: candidatosDb, isLoading: carregandoCandidatos } =
		api.diretoria.candidatos.list.useQuery(
			{ semestreId: semestreSelecionado?.id ?? "c0000000000000000000000000" },
			{ enabled: Boolean(semestreSelecionado) },
		);
	const criar = api.diretoria.candidatos.create.useMutation({
		gcTime: 0,
		onSuccess: () => utils.diretoria.candidatos.list.invalidate(),
	});
	const atualizar = api.diretoria.candidatos.update.useMutation({
		gcTime: 0,
		onSuccess: () => utils.diretoria.candidatos.list.invalidate(),
	});
	const remover = api.diretoria.candidatos.remove.useMutation({
		onSuccess: () => utils.diretoria.candidatos.list.invalidate(),
	});
	const candidatos = (candidatosDb ?? []).map((candidato) => ({
		...candidato,
		dataNascimento: candidato.dataNascimento.toISOString().slice(0, 10),
		criadoEm: candidato.createdAt.toISOString(),
		curso:
			candidato.curso === "SMARTPHONE"
				? ("Smartphone" as const)
				: ("Computador" as const),
	}));
	const planilha = usePlanilhaInscricoes(semestreSelecionado, candidatos);
	const [busca, setBusca] = useState("");
	const consultaCpf = api.diretoria.candidatos.buscarPorCpf.useMutation({
		gcTime: 0,
	});
	const idsPorCpf =
		consultaCpf.variables?.semestreId === semestreSelecionado?.id
			? consultaCpf.data
			: undefined;
	// Controle do Modal
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [candidatoEditando, setCandidatoEditando] = useState<Candidato | null>(
		null,
	);

	// Estado do formulário
	const [form, setForm] = useState<
		Omit<Candidato, "id" | "criadoEm" | "cpfMascarado"> & { cpf: string }
	>({
		ficha: "",
		nome: "",
		dataNascimento: "",
		cpf: "",
		telefone: "",
		emergencia: "",
		curso: "Smartphone",
	});

	// Filtros e Separação
	const alterarSemestre = (novoSemestreId: string) => {
		consultaCpf.reset();
		setSemestreId(novoSemestreId);
	};
	const alterarBusca = (valor: string) => {
		consultaCpf.reset();
		setBusca(valor);
	};
	const buscarPorCpf = (evento: FormEvent<HTMLFormElement>) => {
		evento.preventDefault();
		const valor = new FormData(evento.currentTarget).get("cpf");
		const cpf = typeof valor === "string" ? normalizarCpfCompleto(valor) : null;
		if (!cpf || !semestreSelecionado || consultaCpf.isPending) return;

		setBusca("");
		evento.currentTarget.reset();
		consultaCpf.mutate({ cpf, semestreId: semestreSelecionado.id });
	};

	const buscaNormalizada = normalizarBusca(busca);
	const idsEncontrados = idsPorCpf ? new Set(idsPorCpf) : null;
	const candidatosFiltrados = candidatos.filter((candidato) =>
		idsEncontrados
			? idsEncontrados.has(candidato.id)
			: !buscaNormalizada ||
				normalizarBusca(candidato.nome).includes(buscaNormalizada) ||
				candidato.ficha.includes(busca.trim()),
	);

	const listaSmartphone = candidatosFiltrados.filter(
		(c) => c.curso === "Smartphone",
	);
	const listaComputador = candidatosFiltrados.filter(
		(c) => c.curso === "Computador",
	);

	// Ações do CRUD
	const fecharModal = () => {
		setIsModalOpen(false);
		setForm((atual) => ({ ...atual, cpf: "" }));
		criar.reset();
		atualizar.reset();
	};

	const abrirModalNovo = () => {
		setForm({
			ficha: "",
			nome: "",
			dataNascimento: "",
			cpf: "",
			telefone: "",
			emergencia: "",
			curso: "Smartphone",
		});
		setCandidatoEditando(null);
		setIsModalOpen(true);
	};

	const abrirModalEdicao = (candidato: Candidato) => {
		const {
			id: _id,
			criadoEm: _criadoEm,
			cpfMascarado: _cpfMascarado,
			...dados
		} = candidato;
		setForm({ ...dados, cpf: "" });
		setCandidatoEditando(candidato);
		setIsModalOpen(true);
	};

	const excluirCandidato = (id: string) => {
		if (confirm("Tem certeza que deseja remover este candidato do sorteio?")) {
			if (semestreSelecionado)
				remover.mutate({ id, semestreId: semestreSelecionado.id });
		}
	};

	const salvarCandidato = (e: FormEvent) => {
		e.preventDefault();

		if (!semestreSelecionado) return;
		const cpf = form.cpf.replace(/\D/g, "");
		const dados = {
			semestreId: semestreSelecionado.id,
			ficha: form.ficha,
			nome: form.nome,
			dataNascimento: new Date(`${form.dataNascimento}T12:00:00`),
			telefone: form.telefone,
			emergencia: form.emergencia,
			curso:
				form.curso === "Smartphone"
					? ("SMARTPHONE" as const)
					: ("COMPUTADOR" as const),
		};
		const opcoes = {
			onSuccess: () => {
				fecharModal();
				if (cpf) consultaCpf.reset();
			},
			onError: (erro: { message: string }) =>
				alert(`Não foi possível salvar a ficha: ${erro.message}`),
		};
		if (candidatoEditando)
			atualizar.mutate(
				{ ...dados, id: candidatoEditando.id, cpf: cpf || undefined },
				opcoes,
			);
		else criar.mutate({ ...dados, cpf }, opcoes);
	};

	return {
		...planilha,
		candidatos,
		semestreSelecionado,
		alterarSemestre,
		semestres,
		busca,
		alterarBusca,
		buscaCpf: {
			buscar: buscarPorCpf,
			limpar: consultaCpf.reset,
			ativa: idsPorCpf !== undefined,
			carregando: consultaCpf.isPending,
			erro: consultaCpf.isError,
		},
		abrirModalNovo,
		listaSmartphone,
		carregandoSemestres,
		carregandoCandidatos: carregandoCandidatos || consultaCpf.isPending,
		abrirModalEdicao,
		excluirCandidato,
		listaComputador,
		isModalOpen,
		fecharModal,
		candidatoEditando,
		salvarCandidato,
		form,
		setForm,
	};
}
