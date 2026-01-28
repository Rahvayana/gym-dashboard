'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/contexts';
import { settingsService } from '@/services';
import { GymSettings } from '@/types';
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Clock,
  FileText,
  DollarSign,
  Save,
  ImageIcon,
} from 'lucide-react';

const DAYS_OF_WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

export default function SettingsPage() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Fetch settings using React Query
  const { data: settings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsService.getSettings(),
  });

  // Local state for form
  const [gymProfile, setGymProfile] = useState({
    name: '',
    phone: '',
    email: '',
    website: '',
    address: '',
  });

  const [operatingHours, setOperatingHours] = useState(
    DAYS_OF_WEEK.reduce((acc, day) => ({
      ...acc,
      [day]: { isOpen: true, open: '06:00', close: '22:00' },
    }), {} as Record<string, { isOpen: boolean; open: string; close: string }>)
  );

  const [taxSettings, setTaxSettings] = useState({
    rate: 0,
    taxId: '',
  });

  const [invoiceSettings, setInvoiceSettings] = useState({
    prefix: '',
    footer: '',
  });

  // Update local state when data is loaded
  useEffect(() => {
    if (settings) {
      setGymProfile({
        name: settings.gymProfile.name || '',
        phone: settings.gymProfile.phone || '',
        email: settings.gymProfile.email || '',
        website: settings.gymProfile.website || '',
        address: settings.gymProfile.address || '',
      });

      setOperatingHours(settings.operatingHours);
      setTaxSettings({
        rate: settings.taxSettings.rate || 0,
        taxId: settings.taxSettings.taxId || '',
      });
      setInvoiceSettings({
        prefix: settings.invoiceSettings.prefix || '',
        footer: settings.invoiceSettings.footer || '',
      });

      if (settings.gymProfile.logo) {
        setLogoPreview(settings.gymProfile.logo);
      }
    }
  }, [settings]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(t('file_too_large') || 'File size must be less than 5MB');
        return;
      }

      // Validate file type
      if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
        alert(t('invalid_file_type') || 'Only JPG, PNG, and WebP images are allowed');
        return;
      }

      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOperatingHoursChange = (
    day: string,
    field: 'isOpen' | 'open' | 'close',
    value: boolean | string
  ) => {
    setOperatingHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Upload logo first if changed
      if (logoFile) {
        const logoResponse = await settingsService.uploadLogo(logoFile);
        setGymProfile((prev) => ({ ...prev, logo: logoResponse.logoUrl }));
      }

      // Update settings
      await settingsService.updateSettings({
        gymProfile: gymProfile,
        operatingHours,
        taxSettings,
        invoiceSettings,
      });

      alert(t('settings_saved'));
      setLogoFile(null); // Reset logo file after successful upload
    } catch (error: any) {
      console.error('Save error:', error);
      const errorMessage = error.response?.data?.message || t('settings_save_failed');
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingSettings) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('settings')}</h1>
        <p className="text-muted-foreground mt-2">
          {t('system_settings') || 'Manage your gym settings and preferences'}
        </p>
      </div>

      <div className="grid gap-6">
        {/* Gym Profile */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              {t('gym_profile')}
            </CardTitle>
            <CardDescription>
              {t('update_gym_info') || 'Update your gym\'s basic information'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Logo Upload */}
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                <div className="h-24 w-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center overflow-hidden bg-muted/30">
                  {logoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoPreview} alt="Gym Logo" className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground/50" />
                      <p className="text-[10px] text-muted-foreground/50 mt-1">Logo</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <Label htmlFor="logo">{t('gym_logo')}</Label>
                <Input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="max-w-md"
                />
                <p className="text-xs text-muted-foreground">
                  {t('upload_logo_desc') || 'Recommended: Square image, minimum 200x200px, PNG or JPG format'}
                </p>
                {logoFile && (
                  <p className="text-xs text-primary">
                    {t('new_logo_selected') || 'New logo selected'}: {logoFile.name}
                  </p>
                )}
              </div>
            </div>

            {/* Gym Name */}
            <div className="space-y-2">
              <Label htmlFor="gymName">{t('gym_name')}</Label>
              <Input
                id="gymName"
                value={gymProfile.name}
                onChange={(e) => setGymProfile({ ...gymProfile, name: e.target.value })}
                placeholder={t('enter_gym_name') || 'Enter gym name'}
              />
            </div>

            {/* Contact Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {t('phone')}
                </Label>
                <Input
                  id="phone"
                  value={gymProfile.phone}
                  onChange={(e) => setGymProfile({ ...gymProfile, phone: e.target.value })}
                  placeholder="+62 21 1234 5678"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {t('email')}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={gymProfile.email}
                  onChange={(e) => setGymProfile({ ...gymProfile, email: e.target.value })}
                  placeholder="info@gym.com"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="website" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  {t('website')}
                </Label>
                <Input
                  id="website"
                  type="url"
                  value={gymProfile.website}
                  onChange={(e) => setGymProfile({ ...gymProfile, website: e.target.value })}
                  placeholder="https://www.gym.com"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {t('gym_address')}
              </Label>
              <Textarea
                id="address"
                value={gymProfile.address}
                onChange={(e) => setGymProfile({ ...gymProfile, address: e.target.value })}
                placeholder={t('enter_address') || 'Enter gym address'}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* Operating Hours */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {t('operating_hours')}
            </CardTitle>
            <CardDescription>
              {t('set_business_hours') || 'Set your gym\'s opening and closing hours for each day'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {DAYS_OF_WEEK.map((day) => {
                const hours = operatingHours[day];
                return (
                  <div key={day} className="flex items-center gap-4 py-2 border-b border-border last:border-0">
                    <div className="w-32 font-medium capitalize">
                      {t(day)}
                    </div>

                    <div className="flex items-center gap-3 flex-1">
                      {hours.isOpen ? (
                        <>
                          <Input
                            type="time"
                            value={hours.open}
                            onChange={(e) => handleOperatingHoursChange(day, 'open', e.target.value)}
                            className="w-32"
                          />
                          <span className="text-muted-foreground">to</span>
                          <Input
                            type="time"
                            value={hours.close}
                            onChange={(e) => handleOperatingHoursChange(day, 'close', e.target.value)}
                            className="w-32"
                          />
                        </>
                      ) : (
                        <span className="text-muted-foreground italic">{t('closed')}</span>
                      )}
                    </div>

                    <Button
                      type="button"
                      variant={hours.isOpen ? 'outline' : 'default'}
                      size="sm"
                      onClick={() => handleOperatingHoursChange(day, 'isOpen', !hours.isOpen)}
                    >
                      {hours.isOpen ? t('closed') : t('open') || 'Open'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Tax & Invoice Settings */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Tax Settings */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                {t('tax_settings')}
              </CardTitle>
              <CardDescription>
                {t('configure_tax') || 'Configure tax and billing settings'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="taxRate">{t('tax_rate')}</Label>
                <Input
                  id="taxRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={taxSettings.rate}
                  onChange={(e) => setTaxSettings({ ...taxSettings, rate: parseFloat(e.target.value) || 0 })}
                  className="text-right"
                />
                <p className="text-xs text-muted-foreground">
                  {t('tax_rate_desc') || 'Enter tax percentage (e.g., 11 for 11%)'}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxId">{t('tax_id')}</Label>
                <Input
                  id="taxId"
                  value={taxSettings.taxId}
                  onChange={(e) => setTaxSettings({ ...taxSettings, taxId: e.target.value })}
                  placeholder="XX.XXX.XXX.X-XXX.XXX"
                />
              </div>
            </CardContent>
          </Card>

          {/* Invoice Settings */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t('invoice_settings')}
              </CardTitle>
              <CardDescription>
                {t('customize_invoice') || 'Customize invoice numbering and notes'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invoicePrefix">{t('invoice_prefix')}</Label>
                <Input
                  id="invoicePrefix"
                  value={invoiceSettings.prefix}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, prefix: e.target.value })}
                  placeholder="INV"
                  maxLength={10}
                />
                <p className="text-xs text-muted-foreground">
                  {t('invoice_prefix_desc') || 'Invoice numbers will be: PREFIX-YYYYMM-0001'}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoiceFooter">{t('invoice_footer')}</Label>
                <Textarea
                  id="invoiceFooter"
                  value={invoiceSettings.footer}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, footer: e.target.value })}
                  placeholder={t('invoice_footer_placeholder') || 'Thank you for your payment!'}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isLoading} size="lg" className="gap-2">
            <Save className="h-4 w-4" />
            {isLoading ? (t('saving') || 'Saving...') : t('save_settings')}
          </Button>
        </div>
      </div>
    </div>
  );
}
