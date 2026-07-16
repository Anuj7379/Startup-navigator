import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";
import { authApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input, TextArea } from "../components/Input";
import { useAuth } from "../context/AuthContext";

const schema = z.object({
  name: z.string().min(2),
  company: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().max(300).optional()
});

export const Profile = () => {
  const { user, setUser } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name || "", company: user?.company || "", location: user?.location || "", bio: user?.bio || "" }
  });

  const onSubmit = async (payload) => {
    const data = await authApi.updateProfile(payload);
    setUser(data.user);
    toast.success("Profile updated");
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl font-black">Profile</h1>
      <Card className="mt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <Input label="Name" error={errors.name?.message} {...register("name")} />
          <Input label="Company" {...register("company")} />
          <Input label="Location" {...register("location")} />
          <TextArea label="Bio" error={errors.bio?.message} {...register("bio")} />
          <Button type="submit" loading={isSubmitting}>Save profile</Button>
        </form>
      </Card>
    </section>
  );
};
