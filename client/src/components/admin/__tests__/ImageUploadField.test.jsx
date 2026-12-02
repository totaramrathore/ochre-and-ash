import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useState } from "react";
import ImageUploadField from "../ImageUploadField.jsx";
import { api, ApiRequestError } from "../../../lib/api.js";

vi.mock("../../../lib/api.js", async () => {
  const actual = await vi.importActual("../../../lib/api.js");
  return { ...actual, api: { upload: vi.fn() } };
});

function Harness({ initial = "" }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <ImageUploadField value={value} onChange={setValue} />
      <output data-testid="value">{value}</output>
    </>
  );
}

const fileInput = () => document.querySelector('input[type="file"]');
const pick = (file) => fireEvent.change(fileInput(), { target: { files: [file] } });

beforeEach(() => vi.clearAllMocks());

describe("ImageUploadField", () => {
  it("lets the user paste an existing image URL and previews it", () => {
    render(<Harness />);
    fireEvent.change(screen.getByPlaceholderText("https://…"), { target: { value: "https://example.com/a.jpg" } });
    expect(screen.getByTestId("value")).toHaveTextContent("https://example.com/a.jpg");
    expect(screen.getByAltText("Preview")).toHaveAttribute("src", "https://example.com/a.jpg");
  });

  it("uploads a chosen image and fills the field with the server-returned URL", async () => {
    api.upload.mockResolvedValueOnce({ data: { url: "/uploads/abc.png" } });
    render(<Harness />);
    pick(new File(["x"], "photo.png", { type: "image/png" }));

    await waitFor(() => expect(screen.getByTestId("value")).toHaveTextContent("/uploads/abc.png"));
    const [path, formData] = api.upload.mock.calls[0];
    expect(path).toBe("/uploads");
    expect(formData.get("image").name).toBe("photo.png");
  });

  it("rejects a non-image file on the client without calling the API", () => {
    render(<Harness />);
    pick(new File(["x"], "notes.pdf", { type: "application/pdf" }));
    expect(screen.getByText("Only JPEG, PNG, or WebP images are allowed.")).toBeInTheDocument();
    expect(api.upload).not.toHaveBeenCalled();
  });

  it("rejects an image over 5MB without calling the API", () => {
    render(<Harness />);
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.jpg", { type: "image/jpeg" });
    pick(big);
    expect(screen.getByText("Image must be 5MB or smaller.")).toBeInTheDocument();
    expect(api.upload).not.toHaveBeenCalled();
  });

  it("shows the server's message when the upload fails", async () => {
    api.upload.mockRejectedValueOnce(new ApiRequestError("Invalid or expired session. Please log in again.", "UNAUTHORIZED", 401));
    render(<Harness />);
    pick(new File(["x"], "photo.png", { type: "image/png" }));
    expect(await screen.findByText("Invalid or expired session. Please log in again.")).toBeInTheDocument();
    expect(screen.getByTestId("value")).toHaveTextContent("");
  });

  it("disables the upload button while an upload is in flight", async () => {
    let resolve;
    api.upload.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    render(<Harness />);
    pick(new File(["x"], "photo.png", { type: "image/png" }));
    expect(await screen.findByRole("button", { name: /uploading/i })).toBeDisabled();
    resolve({ data: { url: "/uploads/done.png" } });
    await waitFor(() => expect(screen.getByRole("button", { name: /upload/i })).not.toBeDisabled());
  });
});
