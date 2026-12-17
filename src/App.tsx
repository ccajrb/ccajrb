import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CommunityCarousel } from './components/CommunityCarousel';
import { ModalitiesAndValues } from './components/ModalitiesAndValues';
import { SpecialtiesSection } from './components/SpecialtiesSection';
import { ApplicantRegistrationSection } from './components/ApplicantRegistrationSection';
import { EnrollmentAndFooter } from './components/EnrollmentAndFooter';
import { FloatingAdvisorButton } from './components/FloatingAdvisorButton';
import { InteractiveModals, type ActiveModalState } from './components/InteractiveModals';
import { RamosArizpeSite } from './components/RamosArizpeSite';
import {
  applyCampusOverride,
  CAMPUSES,
  DEFAULT_ADVISOR_CONTACTS,
  DEFAULT_PAYMENT_CONCEPTS,
  resolveInitialCampus,
  type AdvisorContact,
  type CampusId,
  type CampusOverridesMap,
  type PaymentConcept,
} from './campusConfig';

const LazyRvoeCoahuilaApp = React.lazy(() =>
  import('./components/RvoeCoahuilaApp').then((m) => ({ default: m.RvoeCoahuilaApp }))
);

function isRvoeRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.toLowerCase();
  return p === '/rvoe' || p.startsWith('/rvoe/');
}

export default function App() {
  const [campusId, setCampusId] = useState<CampusId>(() => resolveInitialCampus());
  const [onRvoeRoute, setOnRvoeRoute] = useState<boolean>(() => isRvoeRoute());
  const [activeModal, setActiveModal] = useState<ActiveModalState>({ type: 'none' });
  const [selectedSpecialtyIds, setSelectedSpecialtyIds] = useState<string[]>([]);
  const [openAdminSignal, setOpenAdminSignal] = useState(0);
  const [logoutAdminSignal, setLogoutAdminSignal] = useState(0);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [paymentConcepts, setPaymentConcepts] = useState<PaymentConcept[]>(
    DEFAULT_PAYMENT_CONCEPTS
  );
  const [advisors, setAdvisors] = useState<AdvisorContact[]>(DEFAULT_ADVISOR_CONTACTS);
  const [campusOverrides, setCampusOverrides] = useState<CampusOverridesMap>({});

  const campus = applyCampusOverride(CAMPUSES[campusId], campusOverrides[campusId]);

  useEffect(() => {
    const onPopState = () => {
      setOnRvoeRoute(isRvoeRoute());
      setCampusId(resolveInitialCampus());
      setSelectedSpecialtyIds([]);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (onRvoeRoute) return;
    document.title = campus.institute
      ? `${campus.name} | ${campus.institute}`
      : `${campus.name} | Bachillerato SEP Coahuila`;
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = campus.logo;
    }
  }, [campus, onRvoeRoute]);

  const handleSelectCampus = (nextCampus: CampusId) => {
    if (nextCampus === campusId) return;
    setCampusId(nextCampus);
    setSelectedSpecialtyIds([]);
    setActiveModal({ type: 'none' });
    const nextUrl = nextCampus === 'ramos-arizpe' ? '/ramos-arizpe' : '/';
    try {
      window.history.pushState({}, '', nextUrl);
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    fetch('/api/pricing')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.concepts && Array.isArray(data.concepts) && data.concepts.length > 0) {
          setPaymentConcepts(data.concepts);
        }
      })
      .catch(() => {});

    fetch('/api/advisors')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.advisors && Array.isArray(data.advisors) && data.advisors.length > 0) {
          setAdvisors(data.advisors);
        }
      })
      .catch(() => {});

    fetch('/api/campus-overrides')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.overrides && typeof data.overrides === 'object') {
          setCampusOverrides(data.overrides);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleSpecialty = (id: string) => {
    setSelectedSpecialtyIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const scrollToApplicantRegistration = () => {
    const el = document.getElementById('registro-aspirantes');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAdmin = () => {
    setOpenAdminSignal((prev) => prev + 1);
    scrollToApplicantRegistration();
  };

  const handleAdminLogout = () => {
    setLogoutAdminSignal((prev) => prev + 1);
  };

  const registrationNode = (
    <ApplicantRegistrationSection
      campus={campus}
      selectedSpecialtyIds={selectedSpecialtyIds}
      onToggleSpecialty={handleToggleSpecialty}
      openAdminSignal={openAdminSignal}
      logoutAdminSignal={logoutAdminSignal}
      onAdminSessionChange={setIsAdminLoggedIn}
      paymentConcepts={paymentConcepts}
      onPricingUpdated={setPaymentConcepts}
      advisors={advisors}
      onAdvisorsUpdated={setAdvisors}
      campusOverrides={campusOverrides}
      onCampusOverridesUpdated={setCampusOverrides}
    />
  );

  const sharedOverlays = (
    <div className="print:hidden">
      <InteractiveModals
        campus={campus}
        modal={activeModal}
        selectedSpecialtyIds={selectedSpecialtyIds}
        paymentConcepts={paymentConcepts}
        advisors={advisors}
        onToggleSpecialty={handleToggleSpecialty}
        onClose={() => setActiveModal({ type: 'none' })}
        onSwitchToInquiry={(preselectedModality) =>
          setActiveModal({ type: 'inquiry', preselectedModality })
        }
        onSwitchToPayment={() => setActiveModal({ type: 'payment' })}
      />

      <FloatingAdvisorButton
        campus={campus}
        advisors={advisors}
        onOpenInquiry={() => setActiveModal({ type: 'inquiry' })}
      />
    </div>
  );

  if (onRvoeRoute) {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
            Cargando gestor de documentos RVOE Coahuila...
          </div>
        }
      >
        <LazyRvoeCoahuilaApp />
      </React.Suspense>
    );
  }

  if (campusId === 'ramos-arizpe') {
    return (
      <>
        <RamosArizpeSite
          campus={campus}
          selectedSpecialtyIds={selectedSpecialtyIds}
          onToggleSpecialty={handleToggleSpecialty}
          onSelectCampus={handleSelectCampus}
          onOpenPayment={() => setActiveModal({ type: 'payment' })}
          onOpenInquiry={(preselectedModality) =>
            setActiveModal({ type: 'inquiry', preselectedModality })
          }
          onOpenAdmin={handleOpenAdmin}
          isAdminLoggedIn={isAdminLoggedIn}
          onAdminLogout={handleAdminLogout}
          onSelectModalityModal={(modality) =>
            setActiveModal({ type: 'modality', modality })
          }
          onInspectSpecialtyModal={(specialty) =>
            setActiveModal({ type: 'specialty', specialty })
          }
          onOpenInfoModal={(topic) => setActiveModal({ type: 'info', topic })}
          onScrollToRegistration={scrollToApplicantRegistration}
          advisors={advisors}
          registrationNode={registrationNode}
        />
        {sharedOverlays}
      </>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${campus.theme.pageBg} text-slate-900`}>
      <div className="print:hidden">
        <Navbar
          campus={campus}
          onSelectCampus={handleSelectCampus}
          onOpenPayment={() => setActiveModal({ type: 'payment' })}
          onOpenInquiry={() => setActiveModal({ type: 'inquiry' })}
          onOpenAdmin={handleOpenAdmin}
          isAdminLoggedIn={isAdminLoggedIn}
          onAdminLogout={handleAdminLogout}
          advisors={advisors}
        />
      </div>

      <main className="flex-1">
        <div className="print:hidden">
          <HeroSection
            campus={campus}
            onOpenPayment={() => setActiveModal({ type: 'payment' })}
            onOpenInquiry={() => setActiveModal({ type: 'inquiry' })}
            onOpenInfoModal={(topic) => setActiveModal({ type: 'info', topic })}
          />

          <CommunityCarousel campus={campus} />

          <ModalitiesAndValues
            campus={campus}
            onSelectModality={(modality) =>
              setActiveModal({ type: 'modality', modality })
            }
          />

          <SpecialtiesSection
            campus={campus}
            selectedSpecialtyIds={selectedSpecialtyIds}
            onToggleSpecialty={handleToggleSpecialty}
            onInspectSpecialty={(specialty) =>
              setActiveModal({ type: 'specialty', specialty })
            }
            onProceedWithSelection={scrollToApplicantRegistration}
          />
        </div>

        {registrationNode}
      </main>

      <div className="print:hidden">
        <EnrollmentAndFooter
          campus={campus}
          onSelectCampus={handleSelectCampus}
          onOpenPayment={() => setActiveModal({ type: 'payment' })}
          onOpenRegister={scrollToApplicantRegistration}
          onOpenInfoModal={(topic) => setActiveModal({ type: 'info', topic })}
          visitorCount={campus.visitorsCount}
          advisors={advisors}
        />
      </div>

      {sharedOverlays}
    </div>
  );
}
