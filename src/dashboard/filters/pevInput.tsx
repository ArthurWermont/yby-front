import CloseIcon from "@mui/icons-material/Close";
import {
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { type FC, useContext, useEffect, useMemo, useState } from "react";
import { getClientsByCNPJs } from "../../api/client";
import { AuthContext } from "../../context/auth-context";
import { useDashboardContext } from "../context";

export type IOptions = {
  label: string;
  value: string;
};

const sortOptions = (options: IOptions[]) =>
  options.sort((a, b) =>
    a.label.localeCompare(b.label, "pt-BR", { sensitivity: "base" }),
  );

const PevInput: FC = () => {
  const { changeFilters, selectedPevs, selectedPevNames, mode } =
    useDashboardContext();
  const { user } = useContext(AuthContext);
  const clientDocId: string | undefined =
    (user as any)?.client_id || (user as any)?.client?.documentId;

  const [adminOptions, setAdminOptions] = useState<IOptions[]>([]);

  // Os PEVs do cliente e do gestor são derivados do usuário atual.
  const options = useMemo<IOptions[]>(() => {
    if (mode === "manager") {
      return sortOptions(
        (user?.manager?.clients ?? [])
          .map((client) => ({
            label: client.social_name || client.documentId || "Cliente",
            value: client.documentId || "",
          }))
          .filter((item) => !!item.value),
      );
    }

    if (mode === "client") {
      if (!clientDocId) return [];
      return [
        {
          label:
            (user as any)?.client?.social_name || user?.username || "Cliente",
          value: clientDocId,
        },
      ];
    }

    return adminOptions;
  }, [mode, user, clientDocId, adminOptions]);

  useEffect(() => {
    if (mode !== "admin") return;

    let active = true;
    setAdminOptions([]);

    const fetchOptionsPev = async () => {
      try {
        const response = await getClientsByCNPJs([]);
        if (!active) return;

        const clients: IOptions[] = response.data
          .map((client: any) => ({
            label: client.social_name || client.documentId || "Cliente",
            value: client.documentId || "",
          }))
          .filter((item: IOptions) => !!item.value);

        setAdminOptions(sortOptions(clients));
      } catch (error) {
        if (active) console.error("Erro ao buscar PEVs:", error);
      }
    };

    void fetchOptionsPev();
    return () => {
      active = false;
    };
  }, [mode, user]);

  const onChangeMultiple = (values: string[]) => {
    const validValues = [...new Set(values)].filter((value) =>
      options.some((option) => option.value === value),
    );

    // Clientes e gestores não podem limpar toda a seleção manualmente.
    if (mode !== "admin" && validValues.length === 0) return;

    const selectedNames = validValues.map(
      (value) => options.find((option) => option.value === value)!.label,
    );

    changeFilters({
      selectedPevs: validValues,
      selectedPevNames: selectedNames,
    });
  };

  useEffect(() => {
    if (mode === "admin") return;

    // Remove seleções que deixaram de pertencer ao usuário atual.
    const validValues = selectedPevs.filter((value) =>
      options.some((option) => option.value === value),
    );
    const nextValues = validValues.length
      ? validValues
      : options.length
        ? [options[0].value]
        : [];
    const nextNames = nextValues.map(
      (value) => options.find((option) => option.value === value)!.label,
    );

    if (
      JSON.stringify(selectedPevs) !== JSON.stringify(nextValues) ||
      JSON.stringify(selectedPevNames) !== JSON.stringify(nextNames)
    ) {
      changeFilters({
        selectedPevs: nextValues,
        selectedPevNames: nextNames,
      });
    }
  }, [options, mode, selectedPevs, selectedPevNames, changeFilters]);

  const canClear = mode === "admin" && selectedPevs.length > 0;
  const visiblePevs =
    mode === "admin"
      ? selectedPevs
      : selectedPevs.filter((value) => options.some((o) => o.value === value));

  return (
    <FormControl sx={{ width: 230 }}>
      <InputLabel id="pev-label">
        {mode !== "client" ? "Selecionar PEV" : "PEV selecionado"}
      </InputLabel>
      <Select<string | string[]>
        labelId="pev-label"
        multiple={mode !== "client"}
        value={mode === "client" ? (visiblePevs[0] ?? "") : visiblePevs}
        onChange={(e) => {
          const value = e.target.value;
          onChangeMultiple(
            Array.isArray(value) ? value : value.split(",").filter(Boolean),
          );
        }}
        label={mode !== "client" ? "Selecionar PEV" : "PEV selecionado"}
        readOnly={mode === "client"}
        renderValue={(selected) => {
          const values = Array.isArray(selected)
            ? selected
            : selected
              ? [selected]
              : [];
          return values
            .map(
              (value) =>
                options.find((option) => option.value === value)?.label ||
                value,
            )
            .join(", ");
        }}
        endAdornment={
          canClear && (
            <IconButton
              size="small"
              sx={{ marginRight: 2 }}
              onClick={(e) => {
                e.stopPropagation();
                onChangeMultiple([]);
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )
        }
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default PevInput;
