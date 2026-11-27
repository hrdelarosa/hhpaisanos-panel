import { useAuth } from "@/modules/auth";

export function HomePage() {
  const { data: user } = useAuth();
  return (
    <h1 className="text-3xl font-semibold tracking-tight">
      Te damos la bienvenida, {user?.fullName}
    </h1>
  );
}
