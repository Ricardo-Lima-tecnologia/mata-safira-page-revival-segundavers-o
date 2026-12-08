import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SalesPage } from "@/components/agro-forca/SalesPage";

describe("Página oficial Agro Força", () => {
  it("mantém uma única H1, quatro etapas de uso e seis perguntas frequentes", () => {
    const { container } = render(<SalesPage />);

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll('.uso__card:not([aria-hidden="true"])')).toHaveLength(4);
    expect(container.querySelectorAll(".faq details")).toHaveLength(6);
  });

  it("avança o carrossel de modo de uso pela seta", () => {
    const { container } = render(<SalesPage />);

    fireEvent.click(screen.getByRole("button", { name: "Próxima etapa" }));

    const dots = container.querySelectorAll(".uso__dots span");
    expect(dots[1]).toHaveClass("on");
    expect(screen.getByText("Cuidados essenciais")).toBeInTheDocument();
  });
});
