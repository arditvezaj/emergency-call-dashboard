import { CreateCenterForm } from "@/components/admin/create-center-form";

export default function AdminCreateCenterPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Create Center
        </h1>
        <p className="text-muted-foreground">
          Register a new emergency response center account
        </p>
      </div>

      <CreateCenterForm />
    </div>
  );
}
