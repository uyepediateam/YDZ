'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAuditLogs } from '@/actions/admin';
import { AuditLog } from '@/types';
import { format } from 'date-fns';

export default function AuditPage() {
  const [logs, setLogs] = React.useState<AuditLog[]>([]);

  React.useEffect(() => {
      getAuditLogs().then(setLogs);
  }, []);

  return (
    <div className="space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
          <p className="text-muted-foreground">Track all system activities.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Target</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {logs.map((log) => (
                        <TableRow key={log.id}>
                            <TableCell className="text-sm text-muted-foreground">
                                {format(new Date(log.timestamp), 'MMM d, HH:mm:ss')}
                            </TableCell>
                            <TableCell>{log.user_id}</TableCell>
                            <TableCell className="font-mono text-xs">{log.action_type}</TableCell>
                            <TableCell className="text-sm">{log.target_entity}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
