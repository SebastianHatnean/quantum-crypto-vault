import { render, screen } from "@testing-library/react";
import ReadinessScore from "../components/ReadinessScore";

describe("ReadinessScore", () => {
  it("renders the score value", () => {
    render(<ReadinessScore score={72} />);
    expect(screen.getByText("72")).toBeInTheDocument();
  });

  it("labels SVG with score and status for screen readers", () => {
    render(<ReadinessScore score={90} />);
    expect(
      screen.getByRole("img", { name: /Security readiness score: 90 out of 100/i }),
    ).toBeInTheDocument();
  });

  it("shows Production-Ready label at score >= 85", () => {
    render(<ReadinessScore score={85} />);
    expect(screen.getByText("Production-Ready")).toBeInTheDocument();
  });

  it("shows Mostly Hardened label at score 60–84", () => {
    render(<ReadinessScore score={70} />);
    expect(screen.getByText("Mostly Hardened")).toBeInTheDocument();
  });

  it("shows Needs Attention label at score < 60", () => {
    render(<ReadinessScore score={40} />);
    expect(screen.getByText("Needs Attention")).toBeInTheDocument();
  });
});
