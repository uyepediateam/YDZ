'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { getUsers } from '@/actions/admin';
import { User } from '@/types';
import { format } from 'date-fns';

export default function UsersPage() {
  const [users, setUsers] = React.useState<User[]>([]);

  React.useEffect(() => {
      getUsers().then(setUsers);
  }, []);

  return (
    <div className="space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight">Staff Management</h1>
          <p className="text-muted-foreground">Manage system access.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Joined</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.email}</TableCell>
                            <TableCell><Badge>{user.role}</Badge></TableCell>
                            <TableCell className="text-muted-foreground">
                                {format(new Date(user.created_at), 'MMM d, yyyy')}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
