import Studio from "./studio";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; demo?: string }>;
}) {
  const { theme, demo } = await searchParams;
  return (
    <Studio
      theme={
        Number.isInteger(Number(theme)) &&
        Number(theme) >= 0 &&
        Number(theme) < 6
          ? Number(theme)
          : 0
      }
      demo={demo === "1"}
    />
  );
}
