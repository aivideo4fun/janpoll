import PollTransparency from '@/components/PollTransparency';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { db } from '@/lib/db';
import { accountRequiredForVote } from '@/lib/voting-policy';
import { hasAlreadyVoted } from '@/lib/voter';
import { isPollOpen, getPollDeadline } from '@/lib/poll-utils';
import { getRegionByCode } from '@/lib/regions';

import SmartBackLink from '@/components/SmartBackLink';
import PollClientView from './[id]/PollClientView';

type Props = {
  params: Promise<{
    id: string;
    slug?: string[];
  }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;

  const poll = await db.poll.findUnique({
    where: { id },
    select: {
      question: true,
      active: true,
      dailyStartsAt: true,
      scope: true,
      stateCode: true,
      districtName: true,
      gramPanchayatName: true,
    },
  });

  if (!poll || (poll.dailyStartsAt && poll.dailyStartsAt > new Date())) {
    return {
      title: 'पोल नहीं मिला | JanPoll India',
      description: 'यह पोल उपलब्ध नहीं है।',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const region = getRegionByCode(poll.stateCode);

  // Shared previews show the poll question; platform guidance stays on the page.
  const title = poll.question;
  const description = poll.question;

  const canonical =
    `https://janpoll.in/poll/${encodeURIComponent(id)}`;

  return {
    title: { absolute: title },
    ...(poll.active ? {} : { robots: { index: false, follow: false } }),
    description,
    twitter: { card: 'summary', title, description },
    keywords: [poll.question, region?.en || 'India', 'JanPoll opinion poll'],
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'JanPoll India',
      locale: 'hi_IN',
      type: 'website',
    },
  };
}

export default async function PollPage({ params }: Props) {
  const { id } = await params;

  // Only public poll information is selected.
  // Creator details and individual voter records are excluded.
  const poll = await db.poll.findUnique({
    where: { id },
    select: {
      id: true,
      question: true,
      deadlineDays: true,
      dailyStartsAt: true,
      dailyEndsAt: true,
      active: true,
      requiresLogin: true,
      createdAt: true,

      scope: true,
      stateCode: true,
      topic: true,
      categoryType: true,
      electionType: true,

      districtId: true,
      districtName: true,
      samitiId: true,
      samitiName: true,
      gramPanchayatId: true,
      gramPanchayatName: true,
      samitiWardId: true,
      zilaWardId: true,
      assemblyId: true,

      options: {
        select: {
          id: true,
          text: true,
          voteCount: true,
        },
        orderBy: [
          { order: 'asc' },
          { createdAt: 'asc' },
        ],
      },
    },
  });

  if (!poll || (poll.dailyStartsAt && poll.dailyStartsAt > new Date())) {
    notFound();
  }

  const legacyRajasthan = !poll.stateCode && Boolean(poll.districtId || poll.districtName || poll.gramPanchayatId);
  const region = getRegionByCode(poll.stateCode) || (legacyRajasthan ? getRegionByCode('RJ') : undefined);

  const locationLabel =
    poll.scope === 'NATIONAL' && !legacyRajasthan
      ? 'राष्ट्रीय जनमत'
      : [
          region?.name,
          poll.districtName,
          poll.gramPanchayatName,
        ]
          .filter(Boolean)
          .join(' · ') || 'JanPoll India';

  const query = new URLSearchParams();
  let createHref = '/create';

  if (region && (poll.scope === 'STATE' || legacyRajasthan)) {
    query.set('state', region.slug);

    const electionType = poll.electionType ?? '';

    const isElection = [
      'assembly',
      'sarpanch',
      'samiti',
      'zila',
    ].includes(electionType);

    if (isElection) {
      query.set('electionType', electionType);

      if (poll.districtId) {
        query.set('districtId', poll.districtId);
      }

      if (
        (electionType === 'sarpanch' || electionType === 'samiti') &&
        poll.samitiId
      ) {
        query.set('samitiId', poll.samitiId);
      }

      if (
        electionType === 'sarpanch' &&
        poll.gramPanchayatId
      ) {
        query.set('gramPanchayatId', poll.gramPanchayatId);
      }

      if (
        electionType === 'samiti' &&
        poll.samitiWardId
      ) {
        query.set('samitiWardId', poll.samitiWardId);
      }

      if (
        electionType === 'zila' &&
        poll.zilaWardId
      ) {
        query.set('zilaWardId', poll.zilaWardId);
      }

      if (
        electionType === 'assembly' &&
        poll.assemblyId
      ) {
        query.set('assemblyId', poll.assemblyId);
      }

      createHref = `/create/election?${query.toString()}`;
    } else {
      const topic =
        ['political', 'social', 'sports', 'others'].find(
          (value) => value === poll.topic,
        ) ??
        (
          poll.categoryType === 'political'
            ? 'political'
            : 'others'
        );

      query.set('topic', topic);

      if (poll.districtId) {
        query.set('districtId', poll.districtId);
      }

      createHref = `/create/public?${query.toString()}`;
    }
  } else if (poll.scope === 'NATIONAL') {
    const topic =
      ['political', 'social', 'sports', 'others'].find(
        (value) => value === poll.topic,
      ) ??
      (
        poll.categoryType === 'political'
          ? 'political'
          : 'others'
      );

    query.set('topic', topic);
    createHref = `/create/public?${query.toString()}`;
  }

  if (legacyRajasthan) {
    const legacyQuery = new URLSearchParams({ state: 'rajasthan' });
    if (poll.districtId) legacyQuery.set('districtId', poll.districtId);
    if (poll.districtName) legacyQuery.set('district', poll.districtName);
    if (poll.samitiId) legacyQuery.set('samitiId', poll.samitiId);
    if (poll.samitiName) legacyQuery.set('samiti', poll.samitiName);
    if (poll.gramPanchayatId) legacyQuery.set('gpId', poll.gramPanchayatId);
    if (poll.gramPanchayatName) legacyQuery.set('gp', poll.gramPanchayatName);
    if (poll.samitiWardId) legacyQuery.set('samitiWardId', poll.samitiWardId);
    if (poll.zilaWardId) legacyQuery.set('zilaWardId', poll.zilaWardId);
    if (poll.electionType) legacyQuery.set('electionType', poll.electionType);
    createHref = '/create/rajasthan?' + legacyQuery.toString();
  }

  if (region?.code === 'RJ') createHref = `/create/rajasthan?${query.toString()}`;

  const alreadyVoted = await hasAlreadyVoted(poll.id);
  const isOpen = isPollOpen(poll);

  const fallbackHref =
    region && (poll.scope === 'STATE' || legacyRajasthan)
      ? region.code === 'RJ'
        ? '/rajasthan'
        : `/state/${region.slug}`
      : '/';

  return (
    <main
      lang="hi"
      className="min-h-screen bg-[#F5F8F6] px-4 py-6 sm:px-6 sm:py-9"
    >
      <div className="mx-auto w-full max-w-5xl">
        <nav
          aria-label="Poll navigation"
          className="mb-6 flex flex-wrap items-center justify-between gap-3"
        >
          <SmartBackLink
            fallbackHref={fallbackHref}
            className="inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-sm leading-7 text-emerald-800 transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            ← वापस जाएँ
          </SmartBackLink>

          <Link
            href={createHref}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm leading-7 text-emerald-900 transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            ＋ नया पोल बनाएँ
          </Link>
        </nav>

        <PollClientView
          key={poll.id}
          poll={{
            id: poll.id,
            requiresLogin: accountRequiredForVote(poll),
            locationLabel,
            createHref,
            question: poll.question,
            deadlineDays: poll.deadlineDays,
            endsAt: getPollDeadline(poll).toISOString(),
            createdAt: poll.createdAt.toISOString(),
            options: poll.options,
          }}
          alreadyVoted={alreadyVoted}
          isOpen={isOpen}
        />
        <PollTransparency pollId={poll.id} createdAt={poll.createdAt} accountRequired={accountRequiredForVote(poll)} open={isOpen} totalVotes={poll.options.reduce((sum,option)=>sum+option.voteCount,0)} />
      </div>
    </main>
  );
}