import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ReferenceSelect } from "components/forms/ReferenceSelect";

const renderSelect = (value: number | null, onChange: () => void) =>
    render(
        <ReferenceSelect
            id="recipe-type"
            label="Recipe Type"
            placeholder="Select recipe type"
            options={[{ id: 1, name: "Soup" }]}
            value={value}
            error={null}
            onChange={onChange}
        />,
    );

describe("ReferenceSelect", () => {
    it("should call onChange with the numeric id when an option is selected", async () => {
        const onChange = jest.fn();

        renderSelect(null, onChange);

        await userEvent.selectOptions(screen.getByRole("combobox"), "Soup");

        expect(onChange).toHaveBeenCalledWith(1);
    });

    it("should call onChange with null when the selection is cleared", () => {
        const onChange = jest.fn();

        renderSelect(1, onChange);

        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "" },
        });

        expect(onChange).toHaveBeenCalledWith(null);
    });
});
