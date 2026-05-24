import {useQuery} from '@tanstack/react-query';
import {getAuditLogItems} from './audit.api';
import {AuditLogEntry, PaginatedResponse} from "@/types/domain";

export function useAuditLogQuery() {
    return useQuery<PaginatedResponse<AuditLogEntry>>({
        queryKey: ['auditLog'],
        queryFn: getAuditLogItems,
    });
}