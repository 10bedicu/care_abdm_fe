"use client";

import { FC, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { IdCardIcon } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";

import { apis } from "@/apis";
import { APIError, errorMessage } from "@/apis/request";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { I18NNAMESPACE } from "@/lib/constants";
import { toast } from "@/lib/utils";

type ProfileUser = {
  id: string;
};

type UserProfileSectionsProps = {
  user: ProfileUser;
  isOwnProfile: boolean;
  className?: string;
};

const schema = z.object({
  hp_id: z.string().trim().min(1),
});

type FormValues = z.infer<typeof schema>;

const UserProfileSections: FC<UserProfileSectionsProps> = ({
  user,
  className,
}) => {
  const { t } = useTranslation(I18NNAMESPACE);
  const queryClient = useQueryClient();
  const userId = user?.id;

  const { data: record } = useQuery({
    queryKey: ["healthProfessional", userId],
    queryFn: async () => {
      try {
        return await apis.healthProfessional.get(userId);
      } catch (error) {
        if (error instanceof APIError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!userId,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { hp_id: "" },
  });

  useEffect(() => {
    if (record?.hp_id) {
      form.setValue("hp_id", record.hp_id);
    }
  }, [record, form]);

  const save = useMutation({
    mutationFn: (hpId: string) =>
      record
        ? apis.healthProfessional.partialUpdate(userId, { hp_id: hpId })
        : apis.healthProfessional.create({ user: userId, hp_id: hpId }),
    onSuccess: (saved) => {
      queryClient.setQueryData(["healthProfessional", userId], saved);
      toast.success(t("health_professional__saved"));
    },
    onError: (error) => {
      toast.error(errorMessage(error, t("health_professional__save_error")));
    },
  });

  if (!userId) {
    return null;
  }

  return (
    <section className={className}>
      <div className="mb-4 flex items-center gap-2">
        <IdCardIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <h2 className="text-base font-semibold">
          {t("health_professional__title")}
        </h2>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("health_professional__description")}
      </p>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => save.mutate(values.hp_id))}
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
        >
          <FormField
            control={form.control}
            name="hp_id"
            render={({ field }) => (
              <FormItem className="min-w-0 flex-1">
                <FormLabel>{t("health_professional__hp_id")}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="name@hpr.abdm"
                    autoComplete="off"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" loading={save.isPending}>
            {t("health_professional__save")}
          </Button>
        </form>
      </Form>
    </section>
  );
};

export default UserProfileSections;
