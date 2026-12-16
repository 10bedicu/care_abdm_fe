import {
  ConsentAccessMode,
  ConsentFrequencyUnit,
  ConsentHIType,
  ConsentPurpose,
  ConsentRequest,
} from "@/types/consent";
import { APIError, queryString, request } from "./request";

import { AbhaLoginAccount, AbhaNumber } from "@/types/abhaNumber";
import { GovtOrganization } from "@/types/govtOrganization";
import { HealthFacility } from "@/types/healthFacility";
import { HealthProfessional } from "@/types/healthProfessional";
import { HealthInformation } from "@/types/healthInformation";
import { PaginatedResponse } from "./types";
import { Patient } from "@/types/patient";
import {
  PaymentOrder,
  PaymentOrderActionResponse,
  PaymentOrderListQuery,
} from "@/types/paymentOrder";
import { User } from "@/types/user";

// FIXME: Move all the api specific types to a ./types.ts file

export const apis = {
  consent: {
    list: async (query?: {
      facility?: string;
      patient?: string;
      encounter?: string;
      ordering?: string;
    }) => {
      return await request<PaginatedResponse<ConsentRequest>>(
        "/api/abdm/consent/" + queryString(query)
      );
    },

    create: async (body: {
      encounter: string;
      hi_types: ConsentHIType[];
      purpose: ConsentPurpose;
      from_time: Date | string;
      to_time: Date | string;
      expiry: Date | string;

      access_mode?: ConsentAccessMode;
      frequency_unit?: ConsentFrequencyUnit;
      frequency_value?: number;
      frequency_repeats?: number;
      hip?: null | string;
    }) => {
      return await request<ConsentRequest>("/api/abdm/consent/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    get: async (id: string) => {
      return await request<ConsentRequest>(`/api/abdm/consent/${id}/`);
    },

    checkStatus: async (consentRequest: string) => {
      return await request<{ detail: string }>(
        "/api/abdm/v3/hiu/consent_request_status/",
        {
          method: "POST",
          body: JSON.stringify({ consent_request: consentRequest }),
        }
      );
    },
  },

  healthInformation: {
    get: async (artefactId: string) => {
      return await request<HealthInformation>(
        `/api/abdm/health_information/${artefactId}`
      );
    },
  },

  facility: {
    get: async (facilityId: string) => {
      return await request<{ permissions?: string[] }>(
        `/api/v1/facility/${facilityId}/`
      );
    },
  },

  healthFacility: {
    list: async () => {
      return await request<PaginatedResponse<HealthFacility>>(
        "/api/abdm/health_facility/"
      );
    },

    create: async (body: { facility: string; hf_id: string }) => {
      return await request<HealthFacility>("/api/abdm/health_facility/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    get: async (facilityId: string) => {
      return await request<HealthFacility>(
        `/api/abdm/health_facility/${facilityId}/`
      );
    },

    update: async (
      facilityId: string,
      body: {
        facility: string;
        hf_id: string;
      }
    ) => {
      return await request<HealthFacility>(
        `/api/abdm/health_facility/${facilityId}/`,
        {
          method: "PUT",
          body: JSON.stringify(body),
        }
      );
    },

    partialUpdate: async (
      facilityId: string,
      body: {
        hf_id?: string;
      }
    ) => {
      return await request<HealthFacility>(
        `/api/abdm/health_facility/${facilityId}/`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        }
      );
    },

    registerAsService: async (facilityId: string) => {
      return await request<HealthFacility>(
        `/api/abdm/health_facility/${facilityId}/register_service/`,
        {
          method: "POST",
        }
      );
    },
  },

  healthProfessional: {
    get: async (userId: string) => {
      return await request<HealthProfessional>(
        `/api/abdm/health_professional/${userId}/`
      );
    },

    create: async (body: { user: string; hp_id: string }) => {
      return await request<HealthProfessional>(
        "/api/abdm/health_professional/",
        {
          method: "POST",
          body: JSON.stringify(body),
        }
      );
    },

    partialUpdate: async (userId: string, body: { hp_id: string }) => {
      return await request<HealthProfessional>(
        `/api/abdm/health_professional/${userId}/`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        }
      );
    },
  },

  abhaNumber: {
    get: async (abhaNumberId: string, query?: { facility?: string }) => {
      return await request<AbhaNumber>(
        `/api/abdm/abha_number/${abhaNumberId}/` +
          queryString(
            query?.facility ? { facility: query.facility } : undefined
          )
      );
    },

    create: async (body: Partial<AbhaNumber> & { facility: string }) => {
      return await request<AbhaNumber>("/api/abdm/abha_number/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
  },

  healthId: {
    abhaCreateVerifyAadhaarDemographics: async (body: {
      facility: string;
      transaction_id?: string;
      name: string;
      date_of_birth: string;
      gender: "M" | "F" | "O";
      state_code: string;
      district_code: string;
      pin_code?: string;
      address?: string;
      mobile?: string;
      profile_photo?: string;
      aadhaar: string;
    }) => {
      return await request<{
        transaction_id: string;
        is_new: boolean;
        abha_number: AbhaNumber;
      }>("/api/abdm/v3/health_id/create/verify_aadhaar_demographics/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateAuthInitViaFace: async () => {
      return await request<{
        transaction_id: string;
        detail: string;
      }>("/api/abdm/v3/health_id/create/auth_init_via_face/", {
        method: "POST",
      });
    },

    abhaCreateCapturePidViaFace: async (body: { transaction_id: string }) => {
      return await request<{
        status: "PENDING" | "VERIFIED" | "FAILED" | "COMPLETE";
        transaction_id: string;
        detail: string;
      }>("/api/abdm/v3/health_id/create/capture_pid_via_face/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateVerifyAadhaarFace: async (body: {
      facility: string;
      transaction_id?: string;
      aadhaar: string;
      mobile: string;
    }) => {
      return await request<{
        transaction_id: string;
        is_new: boolean;
        abha_number: AbhaNumber;
      }>("/api/abdm/v3/health_id/create/verify_aadhaar_face/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateVerifyAadhaarBio: async (body: {
      facility: string;
      transaction_id?: string;
      aadhaar: string;
      fingerprint_pid: string;
      mobile: string;
    }) => {
      return await request<{
        transaction_id: string;
        is_new: boolean;
        abha_number: AbhaNumber;
      }>("/api/abdm/v3/health_id/create/verify_aadhaar_bio/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateSendAadhaarOtp: async (body: {
      aadhaar: string;
      transaction_id?: string;
    }) => {
      return await request<{
        transaction_id: string;
        detail: string;
      }>("/api/abdm/v3/health_id/create/send_aadhaar_otp/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateVerifyAadhaarOtp: async (body: {
      facility: string;
      transaction_id: string;
      otp: string;
      mobile: string;
    }) => {
      return await request<{
        transaction_id: string;
        detail: string;
        is_new: boolean;
        abha_number: AbhaNumber;
      }>("/api/abdm/v3/health_id/create/verify_aadhaar_otp/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateLinkMobileNumber: async (body: {
      transaction_id: string;
      mobile: string;
    }) => {
      return await request<{
        transaction_id: string;
        detail: string;
      }>("/api/abdm/v3/health_id/create/link_mobile_number/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateVerifyMobileNumber: async (body: {
      transaction_id: string;
      otp: string;
    }) => {
      return await request<{
        transaction_id: string;
        detail: string;
      }>("/api/abdm/v3/health_id/create/verify_mobile_otp/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateAbhaAddressSuggestion: async (body: {
      transaction_id: string;
    }) => {
      return await request<{
        transaction_id: string;
        abha_addresses: string[];
      }>("/api/abdm/v3/health_id/create/abha_address_suggestion/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaCreateEnrolAbhaAddress: async (body: {
      facility: string;
      transaction_id: string;
      abha_address: string;
    }) => {
      return await request<{
        detail?: string;
        transaction_id: string;
        preferred_abha_address: string;
        abha_number: AbhaNumber;
      }>("/api/abdm/v3/health_id/create/enrol_abha_address/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    linkAbhaNumberAndPatient: async (body: {
      abha_number: string;
      patient: string;
      facility: string;
    }) => {
      return await request<{
        detail: string;
      }>("/api/abdm/v3/health_id/link_patient/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaLoginCheckAuthMethods: async (body: { abha_address: string }) => {
      return await request<{
        abha_number: string;
        auth_methods: string[];
      }>("/api/abdm/v3/health_id/login/check_auth_methods/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaLoginSendOtp: async (body: {
      value: string;
      type: "abha-number" | "abha-address" | "mobile" | "aadhaar";
      otp_system: "abdm" | "aadhaar";
    }) => {
      return await request<{
        transaction_id: string;
        detail: string;
      }>("/api/abdm/v3/health_id/login/send_otp/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaLoginVerifyOtp: async (body: {
      type: "abha-number" | "abha-address" | "mobile" | "aadhaar";
      otp: string;
      transaction_id: string;
      otp_system: "abdm" | "aadhaar";
    }) => {
      return await request<{
        transaction_id: string;
        accounts: AbhaLoginAccount[];
      }>("/api/abdm/v3/health_id/login/verify_otp/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    abhaLoginVerifyUser: async (body: {
      facility: string;
      transaction_id: string;
      account_id: number;
    }) => {
      return await request<{
        abha_number: AbhaNumber;
        created: boolean;
      }>("/api/abdm/v3/health_id/login/verify_user/", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    getAbhaCard: async (query: {
      abha_id?: string;
      facility?: string;
      type: "pdf" | "png";
    }) => {
      return await request<Blob>(
        "/api/abdm/v3/health_id/abha_card/" + queryString(query)
      );
    },
  },

  utility: {
    states: async () => {
      return await request<
        {
          state_name: string;
          state_code: number;
        }[]
      >("/api/abdm/v3/utility/states/");
    },

    districts: async (stateId: number) => {
      return await request<
        {
          district_name: string;
          district_code: number;
        }[]
      >(`/api/abdm/v3/utility/states/${stateId}/districts/`);
    },
  },

  user: {
    getCurrentUser: async () => {
      return await request<User>("/api/v1/users/getcurrentuser/");
    },
  },

  rdService: {
    capture: async () => {
      const response = await fetch("https://127.0.0.1:11100/rd/capture", {
        method: "CAPTURE",
        body: `<?xml version="1.0"?> <PidOptions ver="1.0"> <Opts env="P" fCount="1" fType="2" format="0" pidVer="2.0" wadh="RZ+k4w9ySTzOibQdDHPzCFqrKScZ74b3EibKYy1WyGw=" timeout="10000" posh="UNKNOWN" /> <CustOpts><Param name="mantrakey" value="B0CZLLZ98Z" /></CustOpts> </PidOptions>`,
      }).catch((error) => {
        // the RD service is not reachable; an APIError keeps the host from toasting it too
        throw new APIError("", error, 0);
      });

      return response.text();
    },
  },

  govtOrganization: {
    list: async (query?: {
      level_cache?: number;
      name?: string;
      org_type?: "govt";
      limit?: number;
      offset?: number;
      parent?: string;
    }) => {
      return await request<PaginatedResponse<GovtOrganization>>(
        "/api/v1/govt/organization/" + queryString(query)
      );
    },
  },

  hip: {
    getPatientByToken: async (query: {
      token: number;
      facility_id: string;
    }) => {
      return await request<Patient>(
        `/api/abdm/v3/hip/patient/fetch-by-token/` + queryString(query)
      );
    },
  },

  scanPay: {
    orders: {
      list: async (query: PaymentOrderListQuery) => {
        const params = Object.fromEntries(
          Object.entries(query).filter(
            ([, value]) => value !== undefined && value !== ""
          )
        ) as Record<string, string | number | boolean>;
        return await request<PaginatedResponse<PaymentOrder>>(
          "/api/abdm/v3/scan-pay/orders/" + queryString(params)
        );
      },

      checkStatus: async (orderId: string) => {
        return await request<PaymentOrderActionResponse>(
          `/api/abdm/v3/scan-pay/orders/${orderId}/check-status/`,
          { method: "POST" }
        );
      },

      cancel: async (orderId: string) => {
        return await request<PaymentOrderActionResponse>(
          `/api/abdm/v3/scan-pay/orders/${orderId}/cancel/`,
          { method: "POST" }
        );
      },

      markPaid: async (
        orderId: string,
        body: { reference_number: string; note?: string }
      ) => {
        return await request<PaymentOrderActionResponse>(
          `/api/abdm/v3/scan-pay/orders/${orderId}/mark-paid/`,
          { method: "POST", body: JSON.stringify(body) }
        );
      },
    },
  },
};
