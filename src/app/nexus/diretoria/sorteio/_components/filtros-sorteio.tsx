"use client";
import { Plus, Search } from "lucide-react";
import type { useGerenciarSorteio } from "./use-gerenciar-sorteio";

type Estado = ReturnType<typeof useGerenciarSorteio>;
type FiltrosSorteioProps = {
	semestreSelecionado: Estado["semestreSelecionado"];
	alterarSemestre: Estado["alterarSemestre"];
	semestres: Estado["semestres"];
	busca: NonNullable<Estado["busca"]>;
	alterarBusca: Estado["alterarBusca"];
	buscaCpf: Estado["buscaCpf"];
	abrirModalNovo: NonNullable<Estado["abrirModalNovo"]>;
};

export function FiltrosSorteio({
	semestreSelecionado,
	alterarSemestre,
	semestres,
	busca,
	alterarBusca,
	buscaCpf,
	abrirModalNovo,
}: FiltrosSorteioProps) {
	return (
		<div className="view-diretoria-sorteio-filtros-sorteio flex flex-col lg:flex-row items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-gray-200 shadow-sm">
			<label className="flex w-full items-center gap-2 px-2 text-sm font-medium text-gray-600 lg:w-48">
				Semestre
				<select
					value={semestreSelecionado?.id ?? ""}
					onChange={(e) => alterarSemestre(e.target.value)}
					className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-sm text-gray-700 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-100"
				>
					{semestres?.map((semestre) => (
						<option key={semestre.id} value={semestre.id}>
							{semestre.codigo}
							{semestre.ativo ? " — ativo" : ""}
						</option>
					))}
				</select>
			</label>
			<div className="flex min-w-0 items-center gap-3 w-full">
				<Search aria-hidden="true" className="w-5 h-5 text-gray-400 shrink-0" />
				<input
					type="text"
					aria-label="Buscar por nome ou ficha"
					placeholder="Buscar por nome ou ficha..."
					value={busca}
					onChange={(e) => alterarBusca(e.target.value)}
					className="w-full bg-transparent border-none focus:outline-none text-sm text-gray-700 placeholder:text-gray-400 py-2"
				/>
			</div>
			<div className="w-full min-w-0">
				<form
					key={semestreSelecionado?.id}
					method="post"
					onSubmit={buscaCpf.buscar}
					className="flex items-center gap-2"
				>
					<input
						name="cpf"
						type="password"
						inputMode="numeric"
						autoComplete="off"
						aria-label="CPF completo do candidato"
						placeholder="CPF (11 dígitos)"
						title="Digite os 11 dígitos, com ou sem pontuação"
						pattern="[0-9]{11}|[0-9]{3}[.][0-9]{3}[.][0-9]{3}-[0-9]{2}"
						maxLength={14}
						required
						className="w-full min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-sm text-gray-700 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-100 [&::-ms-reveal]:hidden"
					/>
					<button
						type="submit"
						disabled={!semestreSelecionado || buscaCpf.carregando}
						className="min-h-11 shrink-0 rounded-lg px-2 text-sm font-semibold text-sky-700 disabled:opacity-50"
					>
						Buscar CPF
					</button>
				</form>
				{buscaCpf.ativa && (
					<button
						type="button"
						onClick={buscaCpf.limpar}
						className="px-2 py-1 text-sm font-semibold text-sky-700 underline"
					>
						Limpar busca por CPF
					</button>
				)}
				{buscaCpf.erro && (
					<p role="alert" className="px-2 text-sm text-red-700">
						Não foi possível buscar pelo CPF. Tente novamente.
					</p>
				)}
			</div>
			<button
				type="button"
				onClick={abrirModalNovo}
				className="flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 bg-sky-600 text-white text-sm font-medium rounded-xl hover:bg-sky-700 hover:-translate-y-0.5 hover:shadow-md transition-all shrink-0"
			>
				<Plus className="w-4 h-4" />
				Adicionar Ficha
			</button>
		</div>
	);
}
