import Link from 'next/link';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';
import { formatIndiaDate, formatIndiaDateTime, whatsappDigits } from '@/lib/format-india';
import { getCoverage, getUnmappedPolls, type CoverageData } from '@/lib/coverage';
import LoginScreen from './components/LoginScreen';
import AdminHeader from './components/AdminHeader';
import AdminAccordion from './components/AdminAccordion';
import ContactMsgs from './components/ContactMsgs';
import Subscribers from './components/Subscribers';
import PollsList from './components/PollsList';
import CoverageAnalytics from './components/CoverageAnalytics';
import UnmappedPolls from './components/UnmappedPolls';
import LocationManager from './components/LocationManager';
import {
  handleLogout,
  editPoll,
  deletePoll,
  addPollOption,
  deleteMessage,
} from './actions/adminActions';
import {
  assignPollLocation,
  addSamitis,
  addGramPanchayats,
  addZilaWards,
  addSamitiWards,
  updateLocationName,
  deleteLocationItem,
} from './actions/locationActions';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;
const SUBSCRIBER_PREVIEW = 100;

type AdminSearchParams = {
  error?: string;
  page?: string;
  search?: string;
  subs?: string;
  cov?: string;
  map?: string;
  loc?: string;
  msg?: string;
};

type DistrictItem = { id: string; nameHi: string; nameEn: string; stateCode?: string | null };

export default async function AdminDashboard(props: {
  searchParams?: Promise<AdminSearchParams>;
}) {
  const params = props.searchParams ? await props.searchParams : {};

  if (!(await isAdmin())) {
    return <LoginScreen error={params.error} />;
  }

  const currentPage = Math.max(1, parseInt(params.page ?? '1', 10) || 1);
  const searchQuery = (params.search ?? '').trim().slice(0, 100);
  const showAllSubscribers = params.subs === 'all';
  const flashMessage = (params.msg ?? '').slice(0, 250);

  const pollsOpen = Boolean(searchQuery) || currentPage > 1;

  const failed: string[] = [];
  async function safe<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
    try {
      return await run();
    } catch (e) {
      console.error(`${label} डेटा लोड करने में विफल:`, e);
      failed.push(label);
      return fallback;
    }
  }

  const pollWhere = searchQuery ? { OR: [{ question: { contains: searchQuery } }, { creatorReference: searchQuery }, { id: searchQuery }] } : {};

  const [polls, totalPolls, messages, subscribers, totalSubscribers, voteSum, districts, coverage] =
    await Promise.all([
      safe(
        'पोल',
        () =>
          db.poll.findMany({
            where: pollWhere,
            orderBy: { createdAt: 'desc' },
            include: { options: true },
            skip: (currentPage - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
          }),
        [] as any[]
      ),
      safe('पोल गणना', () => db.poll.count({ where: pollWhere }), 0),
      safe('संपर्क संदेश', () => db.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }), [] as any[]),
      safe(
        'सदस्य सूची',
        () =>
          (db as any).newsletterSubscriber.findMany({
            orderBy: { createdAt: 'desc' },
            ...(showAllSubscribers ? {} : { take: SUBSCRIBER_PREVIEW }),
          }),
        [] as any[]
      ),
      safe('सदस्य गणना', () => (db as any).newsletterSubscriber.count(), 0),
      safe('कुल मत', () => db.pollOption.aggregate({ _sum: { voteCount: true } }), null as any),
      safe(
        'जिले',
        () =>
          db.district.findMany({
            select: { id: true, nameHi: true, nameEn: true, stateCode: true },
            orderBy: { nameEn: 'asc' },
          }),
        [] as DistrictItem[]
      ),
      safe('पंचायत कवरेज', () => getCoverage(), null as CoverageData | null),
    ]);

  const unmappedPolls = coverage
    ? await safe(
        'बिना पंचायत वाले पोल',
        () => getUnmappedPolls(coverage.unmappedIds),
        [] as Awaited<ReturnType<typeof getUnmappedPolls>>
      )
    : [];

  const totalVotes = voteSum?._sum?.voteCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalPolls / PAGE_SIZE));
  const unmappedCount = coverage?.unmappedIds.length ?? 0;

  return (
    <main className="min-h-screen bg-slate-100 pb-14">
      <AdminHeader
        totalPolls={totalPolls}
        totalVotes={totalVotes}
        totalSubscribers={totalSubscribers}
        totalMessages={messages.length}
        logoutAction={handleLogout}
      />

      <nav className="mx-auto mt-6 grid max-w-7xl gap-3 px-4 sm:grid-cols-2 lg:grid-cols-5"><Link href="/admin/daily-question" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 font-semibold text-emerald-900">आज का सवाल / Daily Question →</Link><Link href="/admin/exports" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">Contacts & Creator Exports →</Link><Link href="/admin/poll-activity" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">Poll Creation Report</Link><Link href="/admin/location-suggestions" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">Question Location Mapping</Link><Link href="/admin/analytics" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">Audience & Voting Analytics →</Link><Link href="/admin/polls" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">State Poll Manager →</Link><Link href="/admin/locations" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">Location Manager →</Link><Link href="/admin/content" className="rounded-2xl border border-emerald-100 bg-white p-5 font-semibold text-emerald-900">Articles & Updates →</Link></nav>
      <div className="mx-auto mt-8 max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
        {flashMessage && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            ✅ {flashMessage}
          </div>
        )}

        {failed.length > 0 && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            ⚠️ इन विभागों का डेटा लोड नहीं हो सका: {failed.join(', ')}। कृपया पृष्ठ पुनः लोड करें।
          </div>
        )}

        {/* 1. पंचायत कवरेज विश्लेषण */}
        {coverage && (
          <AdminAccordion
            icon="📈"
            title="पंचायत कवरेज विश्लेषण"
            subtitle="कितनी पंचायतों में पोल सक्रिय रूप से चल रहे हैं"
            count={coverage.totals.gpWithRunning}
            countLabel="चालू पोल वाली पंचायतें"
            tone="emerald"
            defaultOpen={Boolean(params.cov)}
          >
            <CoverageAnalytics data={coverage} />
          </AdminAccordion>
        )}

        {/* 2. बिना पंचायत वाले पोल */}
        <AdminAccordion
          icon="📍"
          title="बिना पंचायत वाले पोल"
          subtitle="जिले में सीधे बनाए गए पोल को उनकी संबंधित पंचायत से जोड़ें"
          count={unmappedCount}
          countLabel="जोड़ना बाकी"
          tone="amber"
          defaultOpen={Boolean(params.map)}
        >
          <UnmappedPolls
            polls={unmappedPolls}
            total={unmappedCount}
            districts={districts}
            assignPollLocation={assignPollLocation}
            formatIndiaDateTime={formatIndiaDateTime}
          />
        </AdminAccordion>

        {/* 3. स्थान डेटा प्रबंधन */}
        <AdminAccordion
          icon="🗺️"
          title="स्थान डेटा प्रबंधन"
          subtitle="पंचायत समितियाँ, ग्राम पंचायतें, समिति वार्ड और जिला परिषद वार्ड प्रबंधित करें"
          count={coverage?.totals.samitis ?? 0}
          countLabel="कुल समितियाँ"
          tone="blue"
          defaultOpen={Boolean(params.loc)}
        >
          <LocationManager
            districts={districts}
            addSamitis={addSamitis}
            addGramPanchayats={addGramPanchayats}
            addSamitiWards={addSamitiWards}
            addZilaWards={addZilaWards}
            updateLocationName={updateLocationName}
            deleteLocationItem={deleteLocationItem}
          />
        </AdminAccordion>

        {/* 4. उपयोगकर्ता संपर्क संदेश */}
        <AdminAccordion
          icon="✉️"
          title="उपयोगकर्ता संपर्क संदेश"
          subtitle="संपर्क फ़ॉर्म से प्राप्त सभी संदेश देखें और प्रबंधित करें"
          count={messages.length}
          countLabel="कुल संदेश"
          tone="blue"
        >
          <ContactMsgs
            messages={messages as any}
            deleteMessage={deleteMessage}
            formatIndiaDateTime={formatIndiaDateTime}
            whatsappDigits={whatsappDigits}
          />
        </AdminAccordion>

        {/* 5. न्यूज़लेटर सदस्य सूची */}
        <AdminAccordion
          icon="📧"
          title="न्यूज़लेटर सदस्य सूची"
          subtitle="पंजीकृत सदस्यों के ईमेल पते देखें और प्रबंधित करें"
          count={totalSubscribers}
          countLabel="कुल सदस्य"
          tone="amber"
          defaultOpen={showAllSubscribers}
        >
          <Subscribers
            subscribers={subscribers as any}
            total={totalSubscribers}
            showAll={showAllSubscribers}
            formatIndiaDateTime={formatIndiaDateTime}
          />
        </AdminAccordion>

        {/* 6. पोल प्रबंधन */}
        <AdminAccordion
          icon="📊"
          title="पोल प्रबंधन"
          subtitle="पोल खोजें, संपादित करें, विकल्प जोड़ें या हटाएँ"
          count={totalPolls}
          countLabel="कुल पोल"
          tone="emerald"
          defaultOpen={pollsOpen}
        >
          <form
            action="/admin"
            method="get"
            className="mb-3 flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-3 sm:flex-row"
          >
            <input
              type="search"
              name="search"
              defaultValue={searchQuery}
              placeholder="पोल के प्रश्न द्वारा खोजें..."
              className="min-w-0 flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              🔍 खोजें
            </button>
            {searchQuery && (
              <Link
                href="/admin"
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-center text-xs font-bold text-gray-700 transition hover:bg-gray-50"
              >
                खोज हटाएँ
              </Link>
            )}
          </form>

          <Link href="/admin/poll-locations" className="my-4 inline-block rounded-xl bg-emerald-800 px-5 py-3 text-white">राजस्थान: Poll location audit →</Link>
      <PollsList
            polls={polls}
            totalPolls={totalPolls}
            searchQuery={searchQuery}
            currentPage={currentPage}
            totalPages={totalPages}
            deletePoll={deletePoll}
            editPoll={editPoll}
            addPollOption={addPollOption}
            formatIndiaDate={formatIndiaDate}
          />
        </AdminAccordion>
      </div>
    </main>
  );
}