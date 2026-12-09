import { Button, ButtonProps, buttonVariants } from "@/components/ui/button";
import { ChevronLeftIcon, IdCardIcon } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { FC, createContext, useContext, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { AbhaNumber } from "@/types/abhaNumber";
import { HealthFacility } from "@/types/healthFacility";
import { Link } from "raviger";
import { LinkAbhaForm } from "./LinkAbhaForm";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User } from "@/types/user";
import { I18NNAMESPACE } from "@/lib/constants";
import { apis } from "@/apis";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

type LinkAbhaNumberContextValue = {
  healthFacility?: HealthFacility;
  currentUser?: User;
  facilityId?: string;
};

const LinkAbhaNumberContext = createContext<LinkAbhaNumberContextValue>({});

type LinkAbhaNumberProps = ButtonProps & {
  enforceLinking?: boolean;
  backUrl?: string;
  facilityId?: string;
  label?: string;
  onSuccess: (abhaNumber: AbhaNumber) => void;
};

export const LinkAbhaNumber: FC<LinkAbhaNumberProps> = ({
  facilityId,
  onSuccess,
  backUrl,
  enforceLinking = false,
  label,
  className,
  ...props
}) => {
  const { t } = useTranslation(I18NNAMESPACE);
  const title = label ?? t("generate_link_abha_number");
  const [isDrawerOpen, setIsDrawerOpen] = useState(
    enforceLinking && !!facilityId,
  );

  const handleOnSuccess = (abhaNumber: AbhaNumber) => {
    setIsDrawerOpen(false);
    onSuccess(abhaNumber);
  };

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: apis.user.getCurrentUser,
  });

  const { data: healthFacility } = useQuery({
    queryKey: ["healthFacility", facilityId],
    queryFn: () => apis.healthFacility.get(facilityId!),
    enabled: !!facilityId,
  });

  const disabled = !facilityId || !healthFacility;

  return (
    <LinkAbhaNumberContext.Provider
      value={{
        healthFacility,
        currentUser,
        facilityId,
      }}
    >
      <Drawer
        dismissible={!enforceLinking}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
      >
        <DrawerTrigger disabled={disabled} className="abdm-container w-full">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger className="abdm-container w-full">
                <Button
                  type="button"
                  className={cn(className, "w-full")}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setIsDrawerOpen(true);
                  }}
                  disabled={disabled}
                  {...props}
                >
                  <span>
                    <IdCardIcon />
                  </span>
                  {title}
                </Button>
              </TooltipTrigger>
              {disabled && (
                <TooltipContent className="abdm-container">
                  <p>
                    {facilityId
                      ? t("abha_disabled_due_to_no_health_facility")
                      : t("abha_disabled_due_to_no_facility")}
                  </p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </DrawerTrigger>
        <DrawerContent className="abdm-container">
          <ScrollArea className="h-[90vh]">
            <div className="md:mx-auto max-w-screen md:max-w-md max-md:p-4">
              <DrawerHeader className="flex justify-between items-center max-sm:flex-col">
                <div className="flex-1">
                  <DrawerTitle>{title}</DrawerTitle>
                  <DrawerDescription>
                    {t("link_abha_number_description")}
                  </DrawerDescription>
                </div>

                {backUrl && (
                  <Link
                    href={backUrl}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "max-sm:w-full",
                    )}
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                    {t("go_back")}
                  </Link>
                )}
              </DrawerHeader>
              <div className="pb-6 pr-3">
                <LinkAbhaForm onSuccess={handleOnSuccess} />
              </div>
            </div>
          </ScrollArea>
        </DrawerContent>
      </Drawer>
    </LinkAbhaNumberContext.Provider>
  );
};

export const useLinkAbhaNumberContext = () => {
  const context = useContext(LinkAbhaNumberContext);

  if (!context) {
    throw new Error(
      "useLinkAbhaNumberContext must be used within a LinkAbhaNumberProvider",
    );
  }

  return context;
};
