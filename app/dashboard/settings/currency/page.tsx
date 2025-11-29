'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { CurrencyRate } from '@/types';
import { getCurrencyRates, updateCurrencyRate } from '@/actions/settings';
import { format } from 'date-fns';
import { Save } from 'lucide-react';

export default function CurrencySettingsPage() {
  const [rates, setRates] = React.useState<CurrencyRate[]>([]);
  const [editing, setEditing] = React.useState<Record<string, number>>({});
  const [loading, setLoading] = React.useState(false);

  const fetchRates = async () => {
      const data = await getCurrencyRates();
      setRates(data);
  };

  React.useEffect(() => {
      fetchRates();
  }, []);

  const handleEditChange = (code: string, val: string) => {
      setEditing(prev => ({ ...prev, [code]: parseFloat(val) }));
  };

  const handleSave = async (code: string) => {
      const newRate = editing[code];
      if (!newRate || newRate <= 0) return alert("Invalid rate");

      setLoading(true);
      await updateCurrencyRate(code, newRate);
      setLoading(false);
      setEditing(prev => {
          const next = { ...prev };
          delete next[code];
          return next;
      });
      fetchRates();
  };

  return (
    <div className="space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight">Currency Settings</h1>
          <p className="text-muted-foreground">Manage global exchange rates to IDR.</p>
      </div>

      <Card>
          <CardHeader>
              <CardTitle>Exchange Rates (Base: IDR)</CardTitle>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Currency Code</TableHead>
                          <TableHead>Rate to IDR</TableHead>
                          <TableHead>Last Updated</TableHead>
                          <TableHead>Updated By</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {rates.map((rate) => (
                          <TableRow key={rate.code}>
                              <TableCell className="font-bold">{rate.code}</TableCell>
                              <TableCell>
                                  {rate.code === 'IDR' ? (
                                      <span className="text-muted-foreground">1 (Base)</span>
                                  ) : (
                                      <div className="flex items-center space-x-2">
                                          <span>1 {rate.code} = </span>
                                          <Input
                                            type="number"
                                            className="w-32"
                                            defaultValue={rate.rate_to_idr}
                                            onChange={(e) => handleEditChange(rate.code, e.target.value)}
                                          />
                                          <span>IDR</span>
                                      </div>
                                  )}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                  {format(new Date(rate.updated_at), 'MMM d, HH:mm')}
                              </TableCell>
                              <TableCell className="text-sm">{rate.updated_by}</TableCell>
                              <TableCell className="text-right">
                                  {rate.code !== 'IDR' && (
                                      <Button
                                        size="sm"
                                        disabled={loading || !editing[rate.code]}
                                        onClick={() => handleSave(rate.code)}
                                      >
                                          <Save className="w-4 h-4 mr-1" /> Save
                                      </Button>
                                  )}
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
