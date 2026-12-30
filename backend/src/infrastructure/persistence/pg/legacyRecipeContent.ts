// the previous release still reads `content`, so a rollback must find the text there
export const legacyRecipeContent = (
    description: string | null,
    steps: string[],
): string => {
    const numbered = steps.map((step, index) => `${index + 1}. ${step}`);

    return [description, numbered.join("\n")].filter(Boolean).join("\n\n");
};
