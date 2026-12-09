import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FC, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import CreateConsentRequestForm from "../CreateConsentRequestForm";
import { Encounter } from "@/types/encounter";
import { I18NNAMESPACE } from "@/lib/constants";
import { WithMeta } from "@/types/meta";
import { apis } from "@/apis";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

type EncounterActionsProps = {
  encounter: Encounter;
  className?: string;
};

const EncounterActions: FC<WithMeta<EncounterActionsProps>> = ({
  encounter,
  className,
}) => {
  const { t } = useTranslation(I18NNAMESPACE);
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: abhaNumber } = useQuery({
    queryKey: ["abhaNumber", encounter.patient.id, encounter.facility.id],
    queryFn: () =>
      apis.abhaNumber.get(encounter.patient.id, {
        facility: encounter.facility.id,
      }),
    enabled: !!encounter.patient.id,
  });

  const { data: healthFacility } = useQuery({
    queryKey: ["healthFacility", encounter.facility.id],
    queryFn: () => apis.healthFacility.get(encounter.facility.id),
    enabled: !!encounter.facility.id,
  });

  if (!abhaNumber || !healthFacility || !healthFacility.hf_id) {
    return null;
  }

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild className="abdm-container">
          <Button
            variant="ghost"
            className={cn(
              "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors focus:bg-gray-100 focus:text-gray-900 data-disabled:pointer-events-none data-disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0 dark:focus:bg-gray-800 dark:focus:text-gray-50",
              className,
            )}
          >
            {t("hi__fetch_records")}
          </Button>
        </DialogTrigger>
        <DialogContent className="abdm-container sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("hi__fetch_records")}</DialogTitle>
            <DialogDescription>
              {t("hi__fetch_records_description")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            <CreateConsentRequestForm
              abhaNumber={abhaNumber}
              encounter={encounter}
              onSuccess={() => {
                queryClient.invalidateQueries({
                  queryKey: ["consents", encounter.patient.id],
                });
                setIsDialogOpen(false);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EncounterActions;
