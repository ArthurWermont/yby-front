import {
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { type FC, useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { getWastes } from "../../api/wastes";
import { useDashboardContext } from "../context";
import type { IOptions } from "./pevInput";

const WasteInput: FC = () => {
  const [options, setOptions] = useState<IOptions[]>([]);
  const { waste, changeFilters } = useDashboardContext();

  useEffect(() => {
    let active = true;

    const fetchOptionsResiduos = async () => {
      try {
        const response = await getWastes();
        if (!active || !response?.data) return;

        // Os IDs são obtidos do ambiente atual, não de uma lista fixa.
        const residuos = response.data.map((waste: any) => ({
          label: waste.name,
          value: String(waste.id),
        }));
        setOptions(residuos);
      } catch (error) {
        if (active) console.error("Erro ao buscar opções de resíduos:", error);
      }
    };

    void fetchOptionsResiduos();
    return () => {
      active = false;
    };
  }, []);

  const onChange = (value: string) => {
    const wasteName = options.find((o) => o.value === value)?.label || "";
    changeFilters({ waste: value, wasteName });
  };

  return (
    <FormControl sx={{ width: 230 }}>
      <InputLabel id="tipo-label">Tipo de resíduo</InputLabel>
      <Select
        labelId="tipo-label"
        value={waste}
        onChange={(e) => onChange(e.target.value)}
        label="Tipo de resíduo"
        endAdornment={
          waste ? (
            <IconButton
              size="small"
              sx={{ marginRight: 2 }}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          ) : null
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

export default WasteInput;
