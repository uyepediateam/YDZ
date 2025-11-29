'use server';

import { userService } from '@/lib/services/user-service';
import { dbManager } from '@/lib/db/json-db-manager';

export async function getUsers() {
    return userService.getAllUsers();
}

export async function getAuditLogs() {
    return dbManager.read().auditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
