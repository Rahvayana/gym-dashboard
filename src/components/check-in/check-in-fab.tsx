"use client"

import * as React from "react"
import { Html5Qrcode } from "html5-qrcode"
import { 
  Scan, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Key,
  User,
  LogOut,
  CalendarClock
} from "lucide-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { attendanceService, memberService } from "@/services"
import { 
  Button, 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  Input, 
  Label,
  Badge,
  Card,
} from "@/components/ui"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/utils/helpers"
import { differenceInDays, parseISO } from "date-fns"

export function CheckInFAB() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [scannerActive, setScannerActive] = React.useState(false)
  const [scannedCode, setScannedMemberCode] = React.useState<string | null>(null)
  const [lockerNumber, setLockerNumber] = React.useState("")
  const [needsLocker, setNeedsLocker] = React.useState(false)
  
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const scannerRef = React.useRef<Html5Qrcode | null>(null)

  // Fetch member details once scanned
  const { data: member, isLoading: isLoadingMember, error: memberError } = useQuery({
    queryKey: ['member-checkin', scannedCode],
    queryFn: () => memberService.getMemberByCode(scannedCode!),
    enabled: !!scannedCode,
  })

  const checkInMutation = useMutation({
    mutationFn: attendanceService.checkIn,
    onSuccess: (data) => {
      const locker = typeof data.lockerNumber === 'object' && data.lockerNumber?.Valid 
        ? data.lockerNumber.String 
        : (typeof data.lockerNumber === 'string' ? data.lockerNumber : 'None');

      toast({
        title: "Check-in Successful",
        description: `${data.member?.name} has checked in. Locker: ${locker}`,
      })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      reset()
    },
    onError: (error: any) => {
      toast({
        title: "Check-in Failed",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive"
      })
    }
  })

  const checkOutMutation = useMutation({
    mutationFn: (id: number) => attendanceService.checkOut(id),
    onSuccess: (data) => {
      toast({
        title: "Check-out Successful",
        description: `${member?.name} has checked out. Hope to see you again!`,
      })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      reset()
    },
    onError: (error: any) => {
      toast({
        title: "Check-out Failed",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive"
      })
    }
  })

  const startScanner = async () => {
    setScannerActive(true)
    setScannedMemberCode(null)
    
    // Small delay to ensure element is rendered
    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("reader")
        scannerRef.current = html5QrCode
        
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            setScannedMemberCode(decodedText)
            stopScanner()
          },
          () => {} 
        )
      } catch (err) {
        console.error("Scanner Error:", err)
        setScannerActive(false)
      }
    }, 100)
  }

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop()
      await scannerRef.current.clear()
    }
    setScannerActive(false)
  }

  const reset = () => {
    stopScanner()
    setScannedMemberCode(null)
    setLockerNumber("")
    setNeedsLocker(false)
    setIsOpen(false)
  }

  const handleAction = () => {
    if (!member) return

    if (member.activeAttendance) {
      checkOutMutation.mutate(member.id)
    } else {
      checkInMutation.mutate({
        memberCode: member.memberCode,
        lockerNumber: needsLocker ? lockerNumber : undefined
      })
    }
  }

  // Calculate expiry warning
  const expiryDate = member?.currentMembership?.expiryDate
  const daysToExpiry = expiryDate ? differenceInDays(parseISO(expiryDate), new Date()) : null
  const isExpiringSoon = daysToExpiry !== null && daysToExpiry >= 0 && daysToExpiry <= 7

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => { setIsOpen(true); startScanner(); }}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-50 p-0 bg-primary hover:scale-110 transition-transform"
      >
        <Scan className="h-6 w-6 text-primary-foreground" />
      </Button>

      {/* Check-in Modal */}
      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) reset(); }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scan className="h-5 w-5" />
              Member {member?.activeAttendance ? 'Check-out' : 'Check-in'}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            {!scannedCode && (
              <div className="space-y-4">
                <div id="reader" className="overflow-hidden rounded-lg border bg-muted aspect-square w-full"></div>
                <p className="text-center text-sm text-muted-foreground">
                  Position the member&apos;s QR code within the frame
                </p>
                <div className="flex gap-2">
                   <Input 
                    placeholder="Or enter Member Code manually..." 
                    type="text"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setScannedMemberCode(e.currentTarget.value)
                        stopScanner()
                      }
                    }}
                   />
                </div>
              </div>
            )}

            {scannedCode && (
              <div className="space-y-6">
                {isLoadingMember ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : memberError || !member ? (
                  <div className="flex flex-col items-center gap-2 py-4 text-destructive">
                    <AlertCircle className="h-12 w-12" />
                    <p>Member not found or connection error.</p>
                    <Button variant="outline" onClick={() => { setScannedMemberCode(null); startScanner(); }}>
                      Try Again
                    </Button>
                  </div>
                ) : (
                  <>
                    <Card className="p-4 border-primary/20 bg-primary/5">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <User className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{member.name}</h3>
                          <div className="flex items-center gap-2">
                            <Badge variant={member.status === 'active' ? 'success' : 'destructive'}>
                              {member.status}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{member.memberCode}</span>
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Expiry Warning */}
                    {isExpiringSoon && (
                      <div className="flex items-center gap-3 p-3 rounded-md bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 border border-yellow-500/20">
                        <CalendarClock className="h-5 w-5 shrink-0" />
                        <div className="text-xs">
                          <p className="font-bold">Membership Expiring Soon!</p>
                          <p>Expires in {daysToExpiry} day{daysToExpiry !== 1 && 's'} ({new Date(expiryDate).toLocaleDateString()})</p>
                        </div>
                      </div>
                    )}

                    {/* Check-out UI */}
                    {member.activeAttendance ? (
                      <div className="space-y-4">
                        <div className="p-4 rounded-md border bg-orange-500/5 border-orange-500/20 text-center">
                          <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Current Session Details</p>
                          <p className="text-2xl font-bold mt-1">Checked in at {new Date(member.activeAttendance.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          {member.activeAttendance.lockerNumber && (
                            <div className="mt-2 flex items-center justify-center gap-2 text-sm text-orange-600 dark:text-orange-400 font-bold bg-orange-500/10 py-1 rounded">
                              <Key className="h-4 w-4" />
                              PLEASE COLLECT KEY #{
                                typeof member.activeAttendance.lockerNumber === 'object' && member.activeAttendance.lockerNumber?.Valid
                                  ? member.activeAttendance.lockerNumber.String
                                  : (typeof member.activeAttendance.lockerNumber === 'string' ? member.activeAttendance.lockerNumber : '')
                              }
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* Check-in Options */
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="locker-toggle" className="flex flex-col gap-1 cursor-pointer">
                            <span>Assign Locker?</span>
                            <span className="text-xs font-normal text-muted-foreground">Optional locker number assignment</span>
                          </Label>
                          <input 
                            type="checkbox" 
                            id="locker-toggle"
                            className="h-5 w-5 accent-primary" 
                            checked={needsLocker}
                            onChange={(e) => setNeedsLocker(e.target.checked)}
                          />
                        </div>

                        {needsLocker && (
                          <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
                            <Label htmlFor="locker">Locker Number</Label>
                            <div className="relative">
                              <Key className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input 
                                id="locker" 
                                placeholder="e.g. 101" 
                                className="pl-9" 
                                value={lockerNumber}
                                onChange={(e) => setLockerNumber(e.target.value)}
                                autoFocus
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex gap-2 pt-4">
                      <Button variant="outline" className="flex-1" onClick={() => { setScannedMemberCode(null); startScanner(); }}>
                        Retake
                      </Button>
                      <Button 
                        className={cn("flex-1 gap-2", member.activeAttendance ? "bg-orange-600 hover:bg-orange-700 text-white" : "")} 
                        disabled={checkInMutation.isPending || checkOutMutation.isPending}
                        onClick={handleAction}
                      >
                        {checkInMutation.isPending || checkOutMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : member.activeAttendance ? (
                          <LogOut className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {member.activeAttendance ? 'Confirm Check-out' : 'Confirm Check-in'}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
