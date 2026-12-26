'use client';

import { useMemo } from 'react';

import { useAgentData } from '@/components/providers/agent-data-provider';
import type { AgentCopyVariant } from '@/constants/agent-copy-variant';
import {
  agentCopyVariant,
  isPropertySelfManaged,
  isSelfManagedAgent,
  type AgentPortalServiceLevel,
} from '@/lib/portal-service-level';

/**
 * Copy set for the signed-in agent. With a property it follows that property's service;
 * without one it is portfolio-wide (Self-Manage only when every assigned agency is).
 */
export function useAgentCopyVariant(
  propertyAgencyId?: string,
  serviceLevel?: AgentPortalServiceLevel | null,
): AgentCopyVariant {
  const { agencies } = useAgentData();
  return useMemo(
    () =>
      agentCopyVariant(
        propertyAgencyId
          ? isPropertySelfManaged(agencies, propertyAgencyId, serviceLevel)
          : isSelfManagedAgent(agencies),
      ),
    [agencies, propertyAgencyId, serviceLevel],
  );
}
