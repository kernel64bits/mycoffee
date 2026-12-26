// A plain <img>: the next/image optimizer would fetch without the session cookie.
export function PhotoImage({
  coffee,
  size,
  alt,
  className,
}: {
  coffee: { id: string; photoVersion: string };
  size?: "thumb";
  alt: string;
  className: string;
}) {
  const query = `?${size ? `size=${size}&` : ""}v=${coffee.photoVersion}`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/api/coffees/${coffee.id}/photo${query}`} alt={alt} className={className} />;
}
