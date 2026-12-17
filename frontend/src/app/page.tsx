import Form from "next/form";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4">
      <h1 className="text-4xl font-bold tracking-tight">Comparify</h1>
      <p className="mt-3 text-center text-gray-600">
        Search for a product and see prices and ratings from every store, side by side.
      </p>

      <Form action="/compare" className="mt-8 flex w-full gap-2">
        <input
          name="q"
          type="search"
          required
          minLength={2}
          maxLength={100}
          placeholder="Try &quot;phone&quot; or &quot;backpack&quot;"
          className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
        />
        <button
          type="submit"
          className="rounded-lg bg-black px-6 py-3 font-medium text-white hover:bg-gray-800"
        >
          Compare
        </button>
      </Form>
    </main>
  );
}