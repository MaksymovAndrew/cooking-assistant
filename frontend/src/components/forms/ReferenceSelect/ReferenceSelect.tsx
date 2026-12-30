import type React from "react";

import { FormField } from "components/ui/FormField";
import { Select } from "components/ui/Select";

export interface ReferenceOption {
    id: number;
    name: string;
}

interface ReferenceSelectProps {
    id: string;
    label: string;
    placeholder: string;
    options: ReferenceOption[];
    value: number | null;
    error: string | null;
    onChange: (id: number | null) => void;
}

// picks one row of a reference table, such as a recipe type or a menu category
export const ReferenceSelect: React.FC<ReferenceSelectProps> = ({
    id,
    label,
    placeholder,
    options,
    value,
    error,
    onChange,
}) => (
    <FormField htmlFor={id} label={label} error={error}>
        <Select
            id={id}
            value={value ?? ""}
            hasError={Boolean(error)}
            onChange={(e) => {
                onChange(e.target.value === "" ? null : Number(e.target.value));
            }}
            required
        >
            <option value="" disabled>
                {placeholder}
            </option>
            {options.map((option) => (
                <option key={option.id} value={option.id}>
                    {option.name}
                </option>
            ))}
        </Select>
    </FormField>
);
