import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { ArchiveView } from './components/ArchiveView';
import { AuthPage } from './components/AuthPage';
import { BankSoalView } from './components/BankSoalView';
import { DocumentStage } from './components/DocumentStage';
import { EmptyStage } from './components/EmptyStage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GeneratorForm } from './components/GeneratorForm';
import { GuideView } from './components/GuideView';
import { MateriAjarView } from './components/MateriAjarView';
import { PendingApprovalView } from './components/PendingApprovalView';
import { AppSection, SidebarLayout } from './components/SidebarLayout';
import {
  createInitialBankSoalFormData,
  createInitialFormData,
  createInitialMateriFormData,
  FASE_BY_JENJANG,
  PART_META,
  PART_ORDER,
  SAMPLE_TOPICS,
} from './data/curriculum';
import { auth, testConnection } from './lib/firebase';
import {
  ActiveTabKey,
  AsesmenData,
  BankSoalFormData,
  BankSoalPackage,
  CpData,
  DocumentPartKey,
  LkpdData,
  MateriAjarPackage,
  MateriFormData,
  ModulAjarData,
  PartGenerationState,
  PerangkatFormData,
  PerangkatPackage,
  ProtaPromesData,
  UserProfile,
} from './types/perangkat';
import {
  deleteBankSoalItem,
  deleteMateriItem,
  deletePerangkatItem,
  ensureUserProfile,
  isVerifiedAdminEmail,
  loadBankSoalList,
  loadMateriList,
  loadPerangkatList,
  saveBankSoalItem,
  saveMateriItem,
  savePerangkatItem,
} from './utils/firestoreRepo';
import { normalizeUserStatus } from './utils/validators';

function makeIdlePartStates(): Record<DocumentPartKey, PartGenerationState> {
  return {
    modulAjar: { status: 'idle' },
    cp: { status: 'idle' },
    protaPromes: { status: 'idle' },
    lkpd: { status: 'idle' },
    asesmen: { status: 'idle' },
  };
}

function generateId(prefix = 'gp'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function fetchGeneratedPart(
  part: DocumentPartKey,
  formData: PerangkatFormData
): Promise<ModulAjarData | CpData | ProtaPromesData | LkpdData | AsesmenData> {
  const response = await fetch('/api/generate-part', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ part, formData }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof payload?.error === 'string' && payload.error
        ? payload.error
        : `Gagal membuat ${PART_META[part].label}.`
    );
  }
  return payload.data;
}

const DEMO_PROFILE: UserProfile = {
  uid: 'demo-local',
  displayName: 'Tamu Pratinjau',
  email: '',
  role: 'guru',
  isDemo: true,
};

function GuruPintarApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [activeSection, setActiveSection] = useState<AppSection>('perangkat');

  // Perangkat Pembelajaran state
  const [formData, setFormData] = useState<PerangkatFormData>(createInitialFormData);
  const [currentPackage, setCurrentPackage] = useState<PerangkatPackage | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTabKey>('modulAjar');
  const [partStates, setPartStates] =
    useState<Record<DocumentPartKey, PartGenerationState>>(makeIdlePartStates);
  const [perangkatArchive, setPerangkatArchive] = useState<PerangkatPackage[]>([]);

  // Materi Ajar (PPT) state
  const [materiForm, setMateriForm] = useState<MateriFormData>(createInitialMateriFormData);
  const [currentMateri, setCurrentMateri] = useState<MateriAjarPackage | null>(null);
  const [materiArchive, setMateriArchive] = useState<MateriAjarPackage[]>([]);

  // Bank Soal state
  const [bankSoalForm, setBankSoalForm] = useState<BankSoalFormData>(createInitialBankSoalFormData);
  const [currentBankSoal, setCurrentBankSoal] = useState<BankSoalPackage | null>(null);
  const [bankSoalArchive, setBankSoalArchive] = useState<BankSoalPackage[]>([]);

  const [toast, setToast] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeRunIdRef = useRef<number>(0);
  const materiSaveTimerRef = useRef<number | null>(null);

  const cloudUid = user && !user.isDemo ? user.uid : null;

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  // Boot Firebase connection check and auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await ensureUserProfile({
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Guru',
            emailVerified: fbUser.emailVerified,
          });
          setUser(profile);
        } catch {
          const isAdmin = isVerifiedAdminEmail(fbUser.email, fbUser.emailVerified);
          setUser({
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'Guru',
            email: fbUser.email || '',
            role: isAdmin ? 'admin' : 'guru',
            status: isAdmin ? 'approved' : 'pending',
          });
        }
      } else {
        setUser((prev) => (prev?.isDemo ? prev : null));
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Support optional ?autostart=1 to inspect workspace quickly in demo preview
  useEffect(() => {
    if (typeof window !== 'undefined' && authReady && !user) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        setUser(DEMO_PROFILE);
      }
    }
  }, [authReady, user]);

  // Load archives whenever active user changes
  useEffect(() => {
    if (!user) return;
    let mounted = true;
    const uid = user.isDemo ? null : user.uid;
    Promise.allSettled([
      loadPerangkatList(uid),
      loadMateriList(uid),
      loadBankSoalList(uid),
    ]).then(([pRes, mRes, bRes]) => {
      if (!mounted) return;
      if (pRes.status === 'fulfilled') setPerangkatArchive(pRes.value);
      if (mRes.status === 'fulfilled') setMateriArchive(mRes.value);
      if (bRes.status === 'fulfilled') setBankSoalArchive(bRes.value);
    });
    return () => {
      mounted = false;
    };
  }, [user]);

  const handleAuthenticated = (profile: UserProfile) => {
    setUser(profile);
    setActiveSection('perangkat');
    showToast(`Selamat datang, ${profile.displayName}.`);
  };

  const handleRefreshApproval = async () => {
    const fbUser = auth.currentUser;
    if (!fbUser) return;
    setCheckingStatus(true);
    try {
      const profile = await ensureUserProfile({
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Guru',
        emailVerified: fbUser.emailVerified,
      });
      setUser(profile);
      if (normalizeUserStatus(profile.status, profile.role) === 'approved') {
        showToast('Akun Anda telah diverifikasi! Selamat datang di Guru Pintar.');
      } else {
        showToast('Status masih menunggu verifikasi administrator.');
      }
    } catch {
      showToast('Gagal memeriksa status akun. Periksa koneksi internet Anda.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleLogout = async () => {
    if (user?.isDemo) {
      setUser(null);
      return;
    }
    try {
      await signOut(auth);
      setUser(null);
      setCurrentPackage(null);
      setCurrentMateri(null);
      setCurrentBankSoal(null);
      setActiveSection('perangkat');
    } catch {
      showToast('Gagal keluar akun. Silakan coba lagi.');
    }
  };

  const isGenerating = PART_ORDER.some((k) => partStates[k].status === 'loading');

  const persistPerangkat = useCallback(
    (pkg: PerangkatPackage) => {
      setPerangkatArchive((prev) => [pkg, ...prev.filter((x) => x.id !== pkg.id)].slice(0, 30));
      void savePerangkatItem(pkg, cloudUid).catch(() => {
        showToast('Perangkat tersimpan lokal (sinkronisasi cloud tertunda).');
      });
    },
    [cloudUid, showToast]
  );

  const persistMateri = useCallback(
    (pkg: MateriAjarPackage) => {
      setCurrentMateri(pkg);
      setMateriArchive((prev) => [pkg, ...prev.filter((x) => x.id !== pkg.id)].slice(0, 30));
      if (materiSaveTimerRef.current !== null) {
        window.clearTimeout(materiSaveTimerRef.current);
      }
      materiSaveTimerRef.current = window.setTimeout(() => {
        materiSaveTimerRef.current = null;
        void saveMateriItem(pkg, cloudUid).catch(() => {
          showToast('Materi tersimpan lokal (sinkronisasi cloud tertunda).');
        });
      }, 1000);
    },
    [cloudUid, showToast]
  );

  useEffect(() => {
    return () => {
      if (materiSaveTimerRef.current !== null) {
        window.clearTimeout(materiSaveTimerRef.current);
      }
    };
  }, []);

  const persistBankSoal = useCallback(
    (pkg: BankSoalPackage) => {
      setCurrentBankSoal(pkg);
      setBankSoalArchive((prev) => [pkg, ...prev.filter((x) => x.id !== pkg.id)].slice(0, 30));
      void saveBankSoalItem(pkg, cloudUid).catch(() => {
        showToast('Bank Soal tersimpan lokal (sinkronisasi cloud tertunda).');
      });
    },
    [cloudUid, showToast]
  );

  const runSinglePart = useCallback(
    async (
      runId: number,
      pkgBase: PerangkatPackage,
      part: DocumentPartKey
    ): Promise<void> => {
      setPartStates((prev) => ({ ...prev, [part]: { status: 'loading' } }));
      try {
        const data = await fetchGeneratedPart(part, pkgBase.formData);
        if (activeRunIdRef.current !== runId) return;

        setCurrentPackage((prev) => {
          const target = prev && prev.id === pkgBase.id ? prev : pkgBase;
          const updated: PerangkatPackage = {
            ...target,
            updatedAt: new Date().toISOString(),
            [part]: data,
          };
          persistPerangkat(updated);
          return updated;
        });

        setPartStates((prev) => ({ ...prev, [part]: { status: 'success' } }));
      } catch (err) {
        if (activeRunIdRef.current !== runId) return;
        const message =
          err instanceof Error ? err.message : `Gagal membuat ${PART_META[part].label}.`;
        setPartStates((prev) => ({
          ...prev,
          [part]: { status: 'error', error: message },
        }));
      }
    },
    [persistPerangkat]
  );

  const handleGeneratePerangkat = async () => {
    const selected = PART_ORDER.filter((k) => formData.selectedParts[k]);
    if (selected.length === 0) return;

    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    const now = new Date().toISOString();
    const newPkg: PerangkatPackage = {
      id: generateId('pkg'),
      createdAt: now,
      updatedAt: now,
      formData: { ...formData },
    };

    const nextStates = makeIdlePartStates();
    selected.forEach((k) => {
      nextStates[k] = { status: 'loading' };
    });

    setActiveSection('perangkat');
    setCurrentPackage(newPkg);
    setPartStates(nextStates);
    setActiveTab(selected[0]);

    window.setTimeout(() => {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);

    await Promise.allSettled(selected.map((part) => runSinglePart(runId, newPkg, part)));
    if (activeRunIdRef.current === runId) {
      showToast('Proses penyusunan selesai. Perangkat tersimpan di Riwayat.');
    }
  };

  const handleRegeneratePart = async (part: DocumentPartKey) => {
    if (!currentPackage) return;
    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;
    await runSinglePart(runId, currentPackage, part);
  };

  const handleUpdateIdentity = (patch: Partial<PerangkatFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
    setCurrentPackage((prev) => {
      if (!prev) return prev;
      const updated: PerangkatPackage = {
        ...prev,
        updatedAt: new Date().toISOString(),
        formData: { ...prev.formData, ...patch },
      };
      persistPerangkat(updated);
      return updated;
    });
  };

  const handlePickSample = (sample: (typeof SAMPLE_TOPICS)[number]) => {
    const match = FASE_BY_JENJANG[sample.jenjang].find((x) => x.kelas === sample.kelas);
    setFormData((prev) => ({
      ...prev,
      judul: sample.judul,
      jenjang: sample.jenjang,
      fase: sample.fase,
      kelas: sample.kelas,
      mataPelajaran: sample.mataPelajaran,
      modelPembelajaran: sample.modelPembelajaran,
      alokasiWaktu: match?.durasiJp || prev.alokasiWaktu,
    }));
    document.getElementById('judul-pembelajaran')?.focus();
    showToast('Contoh topik dimuat. Tekan Generate Perangkat Lengkap.');
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#D5EAF8] via-[#EBF5FC] to-[#F4F9FD]">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#1E3A5F]">
          <Loader2 className="h-5 w-5 animate-spin text-[#4A80B8]" />
          <span>Memuat Guru Pintar...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthenticated={handleAuthenticated}
        onEnterPreview={() => setUser({ ...DEMO_PROFILE, status: 'approved' })}
      />
    );
  }

  const effectiveStatus = user.isDemo
    ? 'approved'
    : normalizeUserStatus(user.status, user.role);

  if (effectiveStatus !== 'approved') {
    return (
      <PendingApprovalView
        user={user}
        checking={checkingStatus}
        onRefreshStatus={handleRefreshApproval}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <SidebarLayout
      activeSection={activeSection}
      user={user}
      onNavigate={setActiveSection}
      onLogout={handleLogout}
    >
      {activeSection === 'perangkat' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="no-print lg:sticky lg:top-24">
            <GeneratorForm
              formData={formData}
              isGenerating={isGenerating}
              onChange={setFormData}
              onSubmit={handleGeneratePerangkat}
            />
          </aside>

          <section ref={stageRef} className="min-w-0 scroll-mt-24">
            {currentPackage ? (
              <DocumentStage
                pkg={currentPackage}
                activeTab={activeTab}
                partStates={partStates}
                onSelectTab={setActiveTab}
                onRegeneratePart={handleRegeneratePart}
                onUpdateIdentity={handleUpdateIdentity}
              />
            ) : (
              <EmptyStage onPickSample={handlePickSample} />
            )}
          </section>
        </div>
      )}

      {activeSection === 'materi' && (
        <MateriAjarView
          formData={materiForm}
          currentPackage={currentMateri}
          onFormChange={setMateriForm}
          onPackageChange={persistMateri}
          onToast={showToast}
        />
      )}

      {activeSection === 'bankSoal' && (
        <BankSoalView
          formData={bankSoalForm}
          currentPackage={currentBankSoal}
          onFormChange={setBankSoalForm}
          onPackageChange={persistBankSoal}
          onToast={showToast}
        />
      )}

      {activeSection === 'riwayat' && (
        <ArchiveView
          perangkatItems={perangkatArchive}
          materiItems={materiArchive}
          bankSoalItems={bankSoalArchive}
          isCloudSynced={Boolean(cloudUid)}
          onOpenPerangkat={(pkg) => {
            activeRunIdRef.current += 1;
            setCurrentPackage(pkg);
            setFormData(pkg.formData);
            const states = makeIdlePartStates();
            PART_ORDER.forEach((k) => {
              states[k] = pkg[k] ? { status: 'success' } : { status: 'idle' };
            });
            setPartStates(states);
            setActiveTab(PART_ORDER.find((k) => Boolean(pkg[k])) || 'modulAjar');
            setActiveSection('perangkat');
          }}
          onDeletePerangkat={(id) => {
            setPerangkatArchive((prev) => prev.filter((x) => x.id !== id));
            if (currentPackage?.id === id) setCurrentPackage(null);
            void deletePerangkatItem(id, cloudUid);
            showToast('Perangkat dihapus dari Riwayat.');
          }}
          onOpenMateri={(pkg) => {
            setCurrentMateri(pkg);
            setMateriForm(pkg.formData);
            setActiveSection('materi');
          }}
          onDeleteMateri={(id) => {
            setMateriArchive((prev) => prev.filter((x) => x.id !== id));
            if (currentMateri?.id === id) setCurrentMateri(null);
            void deleteMateriItem(id, cloudUid);
            showToast('Materi Ajar dihapus dari Riwayat.');
          }}
          onOpenBankSoal={(pkg) => {
            setCurrentBankSoal(pkg);
            setBankSoalForm(pkg.formData);
            setActiveSection('bankSoal');
          }}
          onDeleteBankSoal={(id) => {
            setBankSoalArchive((prev) => prev.filter((x) => x.id !== id));
            if (currentBankSoal?.id === id) setCurrentBankSoal(null);
            void deleteBankSoalItem(id, cloudUid);
            showToast('Bank Soal dihapus dari Riwayat.');
          }}
          onStartNew={() => {
            setCurrentPackage(null);
            setPartStates(makeIdlePartStates());
            setFormData(createInitialFormData());
            setActiveSection('perangkat');
          }}
        />
      )}

      {activeSection === 'admin' && user.role === 'admin' && (
        <AdminPanelView
          currentUser={user}
          counts={{
            perangkat: perangkatArchive.length,
            materi: materiArchive.length,
            bankSoal: bankSoalArchive.length,
          }}
          onToast={showToast}
        />
      )}

      {activeSection === 'panduan' && (
        <GuideView onStartGenerator={() => setActiveSection('perangkat')} />
      )}

      {toast && (
        <div
          role="status"
          className="no-print fixed right-5 bottom-5 z-50 rounded-lg bg-[#141E1B] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </SidebarLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GuruPintarApp />
    </ErrorBoundary>
  );
}
