type Props = { title: string };

export default function PagePlaceholder({ title }: Props) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-zinc-400">
        Halaman ini akan diisi di fase berikutnya.
      </p>
    </div>
  );
}
