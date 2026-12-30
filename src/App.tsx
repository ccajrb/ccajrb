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
  CAMPUS_PUBLIC_URLS,
  CAMPUSES,
  DEFAULT_ADVISOR_CONTACTS,
  DEFAULT_PAYMENT_CONCEPTS,
  isProductionCampusDomain,
  resolveInitialCampus,
  type AdvisorContact,
  type CampusId,
  type CampusOverridesMap,
  type PaymentConcept,
} from './campusConfig';
import {
  fetchPublicAdvisors,
  fetchPublicCampusOverrides,
  fetchPublicPricing,
  recordAndFetchCampusVisits,
} from './utils/controlEscolarFirebase';

interface AppProps {
  forcedCampusId?: CampusId;
}

export default function App({ forcedCampusId }: AppProps = {}) {
  const [campusId, setCampusId] = useState<CampusId>(() =>
    resolveInitialCampus(forcedCampusId)
  );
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
  const [liveVisitors, setLiveVisitors] = useState<Record<CampusId, string>>({
    saltillo: CAMPUSES.saltillo.visitorsCount,
    'ramos-arizpe': CAMPUSES['ramos-arizpe'].visitorsCount,
  });

  const campus = applyCampusOverride(CAMPUSES[campusId], campusOverrides[campusId]);
  const activeVisitorCount = liveVisitors[campusId] || campus.visitorsCount;

  useEffect(() => {
    if (forcedCampusId) return;
    const onPopState = () => {
      setCampusId(resolveInitialCampus());
      setSelectedSpecialtyIds([]);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [forcedCampusId]);

  useEffect(() => {
    document.title = campus.institute
      ? `${campus.name} | ${campus.institute}`
      : `${campus.name} | Bachillerato SEP Coahuila`;
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = campus.logo;
    }
  }, [campus]);

  const handleSelectCampus = (nextCampus: CampusId) => {
    if (nextCampus === campusId) return;
    if (forcedCampusId || isProductionCampusDomain()) {
      window.location.assign(CAMPUS_PUBLIC_URLS[nextCampus]);
      return;
    }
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
    fetchPublicPricing()
      .then((concepts) => {
        if (concepts && concepts.length > 0) setPaymentConcepts(concepts);
      })
      .catch(() => {});

    fetchPublicAdvisors()
      .then((list) => {
        if (list && list.length > 0) setAdvisors(list);
      })
      .catch(() => {});

    fetchPublicCampusOverrides()
      .then((overrides) => {
        if (overrides && Object.keys(overrides).length > 0) {
          setCampusOverrides(overrides);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    recordAndFetchCampusVisits(campusId)
      .then((formatted) => {
        if (!active || !formatted) return;
        setLiveVisitors((prev) =>
          prev[campusId] === formatted ? prev : { ...prev, [campusId]: formatted }
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [campusId]);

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
          visitorCount={activeVisitorCount}
          registrationNode={registrationNode}
        />
        {sharedOverlays}
      </>
    );
  }

  return (
    <div className={`min-h-screen max-w-full overflow-x-clip flex flex-col ${campus.theme.pageBg} text-slate-900`}>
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
          visitorCount={activeVisitorCount}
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
          visitorCount={activeVisitorCount}
          advisors={advisors}
        />
      </div>

      {sharedOverlays}
    </div>
  );
}
