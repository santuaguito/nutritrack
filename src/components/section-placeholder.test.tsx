import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Droplets } from "lucide-react";
import { SectionPlaceholder } from "./section-placeholder";

describe("SectionPlaceholder", () => {
  it("identifies the section as unavailable and provides a route home", () => {
    render(
      <SectionPlaceholder
        description="Un registro dedicado al agua pura."
        icon={Droplets}
        title="Agua"
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Agua" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Todavía no hay funciones ni registros para mostrar.",
    );
    expect(screen.getByRole("link", { name: /volver al inicio/i })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
