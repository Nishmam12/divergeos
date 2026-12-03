// The one demo scenario used on every page. People, ideas, positions, AI-default samples and
// spread values are all hand-written illustrations.

import type { Idea, IdeaEvolution, ThinkingSession } from '@/types';

export const DEMO_SESSION_ID = 'demo-research-access';
export const HERO_INTERVENTION_ID = 'int-shadowing';
export const GUARD_PREVIEW_ID = 'guard-microprojects';

/** Bump when this file changes, so a stored copy of the demo is not reused. */
export const DEMO_VERSION = 1;

type IdeaSeed = Pick<Idea, 'id' | 'title' | 'description' | 'intendedUser' | 'problem' | 'mechanism' | 'clusterId' | 'position'> &
  Partial<Idea>;

const idea = (seed: IdeaSeed): Idea => ({
  originParticipantId: null,
  originType: 'human',
  status: 'original',
  preserved: false,
  tags: [],
  introducedAt: 'baseline',
  ...seed,
});

const ideas: Idea[] = [
  // Independent submissions
  idea({
    id: 'i-portal', title: 'Research opportunity discovery portal', originParticipantId: 'p-tahmid',
    description: 'One place where every department posts open research roles for undergraduates.',
    intendedUser: 'Undergraduates looking for a first research role', problem: 'Openings are scattered and often invisible outside a department',
    mechanism: 'Departments post roles to a searchable board', clusterId: 'c-discovery', position: { x: 28, y: 38 },
    tags: ['platform'], retiredAt: 'explored',
  }),
  idea({
    id: 'i-labmap', title: 'Shared map of university laboratories', originParticipantId: 'p-arif',
    description: 'A campus map showing which labs exist, what they study and when they take visitors.',
    intendedUser: 'Students who do not know what research happens near them', problem: 'Students cannot see the research capacity around them',
    mechanism: 'A maintained map of labs with topics, equipment and visiting hours', clusterId: 'c-discovery', position: { x: 40, y: 56 },
    tags: ['space'], retiredAt: 'refined',
  }),
  idea({
    id: 'i-matching', title: 'Research collaboration matching system', originParticipantId: 'p-maliha',
    description: 'Match students to projects from their skills and interests.',
    intendedUser: 'Students and principal investigators', problem: 'Finding a fit depends on who you already know',
    mechanism: 'Profiles matched against project requirements', clusterId: 'c-discovery', position: { x: 34, y: 42 },
    tags: ['platform'], retiredAt: 'explored',
  }),
  idea({
    id: 'i-mentoring', title: 'Student-to-student research mentoring network', originParticipantId: 'p-nusrat',
    description: 'Senior students who have done research guide juniors from other departments.',
    intendedUser: 'First and second year students', problem: 'Beginners do not know how research works or how to ask',
    mechanism: 'Peer circles led by experienced students', clusterId: 'c-peer', position: { x: 74, y: 26 },
    tags: ['peer'], retiredAt: 'refined',
  }),
  idea({
    id: 'i-shadowing', title: 'Research shadowing programme', originParticipantId: 'p-sadman',
    description: 'A student follows a research group for a short period before committing to anything.',
    intendedUser: 'Students unsure whether research suits them', problem: 'Applying requires commitment before any exposure',
    mechanism: 'Time-boxed observation placements across departments', clusterId: 'c-peer', position: { x: 78, y: 36 },
    tags: ['peer', 'exposure'], status: 'underexplored', retiredAt: 'final',
  }),
  idea({
    id: 'i-shortprojects', title: 'Short-term interdisciplinary research projects', originParticipantId: 'p-maliha',
    description: 'Eight-week projects that need students from at least two departments.',
    intendedUser: 'Students who want a bounded first project', problem: 'Long projects are hard to join and rarely cross departments',
    mechanism: 'A project cycle with mixed-department teams', clusterId: 'c-formats', position: { x: 68, y: 70 },
    tags: ['format'], retiredAt: 'refined',
  }),
  idea({
    id: 'i-datasets', title: 'Open dataset challenges hosted by departments', originParticipantId: 'p-sadman',
    description: 'Departments publish a dataset and a question; any student team may attempt it.',
    intendedUser: 'Students from any discipline', problem: 'Entry usually requires being selected first',
    mechanism: 'Open challenges with feedback from the hosting lab', clusterId: 'c-formats', position: { x: 74, y: 80 },
    tags: ['format', 'open'], status: 'underexplored', retiredAt: 'final',
  }),
  idea({
    id: 'i-officehours', title: 'Faculty-led research office hours', originParticipantId: 'p-nusrat',
    description: 'Faculty keep a weekly hour for any student to talk about research.',
    intendedUser: 'Students who want to approach faculty', problem: 'Cold emails go unanswered',
    mechanism: 'Standing open hours, no appointment needed', clusterId: 'c-faculty', position: { x: 24, y: 80 },
    tags: ['faculty'], retiredAt: 'refined',
  }),

  // Collaborative exploration
  idea({
    id: 'i-platform', title: 'Research discovery and matching platform', status: 'merged', introducedAt: 'explored', retiredAt: 'refined',
    description: 'The portal and the matching system combined into one product.',
    intendedUser: 'Undergraduates and research groups', problem: 'Openings are hard to find and fit is left to chance',
    mechanism: 'Searchable roles with suggested matches', clusterId: 'c-discovery', position: { x: 31, y: 40 }, tags: ['platform'],
  }),

  // AI-assisted refinement
  idea({
    id: 'i-collab-platform', title: 'Interdisciplinary research collaboration platform', originType: 'ai_assisted', status: 'modified',
    introducedAt: 'refined',
    description: 'A platform that connects students across departments with university research projects.',
    intendedUser: 'Undergraduates across all departments', problem: 'Cross-department opportunities are hard to discover',
    mechanism: 'Profiles, project listings and matching in one place', clusterId: 'c-discovery', position: { x: 30, y: 37 }, tags: ['platform'],
  }),
  idea({
    id: 'i-labdirectory', title: 'Lab availability map inside the platform', status: 'modified', introducedAt: 'refined',
    description: 'The lab map becomes a tab of the collaboration platform.',
    intendedUser: 'Platform users', problem: 'Students cannot see which labs have room',
    mechanism: 'A map view over platform listings', clusterId: 'c-discovery', position: { x: 36, y: 50 }, tags: ['platform', 'space'],
    originParticipantId: 'p-arif',
  }),
  idea({
    id: 'i-mentormatch', title: 'Mentor-matching module', originType: 'ai_assisted', status: 'modified', introducedAt: 'refined',
    description: 'The platform pairs each new student with a mentor from their listing interests.',
    intendedUser: 'New platform users', problem: 'Beginners need a first contact',
    mechanism: 'Automatic mentor suggestions in the platform', clusterId: 'c-discovery', position: { x: 38, y: 36 }, tags: ['platform'],
  }),
  idea({
    id: 'i-booking', title: 'Office-hour booking feature', originType: 'ai_assisted', status: 'modified', introducedAt: 'refined',
    description: 'Faculty office hours become bookable slots in the platform.',
    intendedUser: 'Platform users', problem: 'Students do not know when faculty are free',
    mechanism: 'Calendar booking attached to faculty profiles', clusterId: 'c-discovery', position: { x: 25, y: 47 }, tags: ['platform'],
  }),
  idea({
    id: 'i-microprojects', title: 'Interdisciplinary micro-projects', status: 'modified', introducedAt: 'refined',
    description: 'Four-week mixed-department projects with a concrete deliverable.',
    intendedUser: 'Students who want a small first project', problem: 'Long projects are hard to join',
    mechanism: 'A recurring cycle of small mixed teams', clusterId: 'c-formats', position: { x: 66, y: 68 }, tags: ['format'],
    originParticipantId: 'p-maliha',
  }),
];

const evolution = (
  id: string,
  sourceIdeaIds: string[],
  resultingIdeaId: string | null,
  changeType: IdeaEvolution['changeType'],
  source: IdeaEvolution['source'],
  stage: IdeaEvolution['stage'],
  timestamp: string,
  description: string,
): IdeaEvolution => ({ id, sourceIdeaIds, resultingIdeaId, changeType, source, stage, timestamp, description });

const evolutions: IdeaEvolution[] = [
  evolution('e-merge', ['i-portal', 'i-matching'], 'i-platform', 'merge', 'merge', 'explored', '2026-01-12T10:20:00Z',
    'The team merged the portal and the matching system.'),
  evolution('e-platform', ['i-platform'], 'i-collab-platform', 'refine', 'ai_rewrite', 'refined', '2026-01-12T10:45:00Z',
    'AI-assisted rewrite broadened it into a collaboration platform.'),
  evolution('e-labmap', ['i-labmap'], 'i-labdirectory', 'refine', 'human_edit', 'refined', '2026-01-12T10:50:00Z',
    'The lab map was folded into the platform as a view.'),
  evolution('e-mentoring', ['i-mentoring'], 'i-mentormatch', 'refine', 'ai_rewrite', 'refined', '2026-01-12T10:55:00Z',
    'AI-assisted rewrite turned peer mentoring into a platform module.'),
  evolution('e-officehours', ['i-officehours'], 'i-booking', 'refine', 'ai_rewrite', 'refined', '2026-01-12T11:00:00Z',
    'AI-assisted rewrite turned office hours into a booking feature.'),
  evolution('e-micro', ['i-shortprojects'], 'i-microprojects', 'refine', 'human_edit', 'refined', '2026-01-12T11:05:00Z',
    'The team shortened the projects to four weeks.'),
  evolution('e-drop-shadowing', ['i-shadowing'], null, 'drop', 'discussion', 'final', '2026-01-12T11:30:00Z',
    'Not carried into the final concept set.'),
  evolution('e-drop-datasets', ['i-datasets'], null, 'drop', 'discussion', 'final', '2026-01-12T11:32:00Z',
    'Not carried into the final concept set.'),
];

export const demoSession: ThinkingSession = {
  id: DEMO_SESSION_ID,
  title: 'Improving University Research Collaboration',
  problemStatement:
    'How might universities make research opportunities more accessible to undergraduate students across different departments?',
  objective: 'Generate several genuinely different approaches to improving undergraduate research participation.',
  duration: '90 minutes',
  constraints: ['No new full-time staff', 'Pilot within one semester'],
  teamSize: 5,
  status: 'active',
  currentStage: 'analysis',
  snapshotStage: 'final',
  createdAt: '2026-01-12T09:30:00Z',
  isDemo: true,
  participants: [
    { id: 'p-tahmid', name: 'Tahmid Rahman', avatar: 'TR', role: 'Computer Science', participationStatus: 'submitted' },
    { id: 'p-nusrat', name: 'Nusrat Jahan', avatar: 'NJ', role: 'Biochemistry', participationStatus: 'submitted' },
    { id: 'p-arif', name: 'Arif Hossain', avatar: 'AH', role: 'Architecture', participationStatus: 'submitted' },
    { id: 'p-maliha', name: 'Maliha Chowdhury', avatar: 'MC', role: 'Economics', participationStatus: 'submitted' },
    { id: 'p-sadman', name: 'Sadman Islam', avatar: 'SI', role: 'Physics', participationStatus: 'submitted' },
  ],
  ideas,
  evolutions,
  clusters: [
    { id: 'c-discovery', name: 'Discovery and matching', description: 'Finding opportunities and pairing people with them' },
    { id: 'c-peer', name: 'Peer pathways', description: 'Learning research from and alongside other people' },
    { id: 'c-formats', name: 'New project formats', description: 'Changing the shape of the research work itself' },
    { id: 'c-faculty', name: 'Faculty access', description: 'Direct routes to academic staff' },
  ],
  comments: [
    { id: 'm-1', ideaId: 'i-shadowing', participantId: 'p-sadman', timestamp: '2026-01-12T11:10:00Z',
      text: 'Shadowing lets someone try research without applying for anything.' },
    { id: 'm-2', ideaId: 'i-collab-platform', participantId: 'p-tahmid', timestamp: '2026-01-12T11:12:00Z',
      text: 'The platform could hold mentoring and office hours too.' },
  ],
  interventions: [
    {
      id: 'int-no-platform',
      kind: 'constraint_inversion',
      title: 'Solve it with no software platform',
      reason: 'Four of the five final concepts depend on the same platform.',
      explore: 'Which routes into research would still work if nothing new could be built online?',
      instructions: ['List what each final concept loses without the platform', 'Each person sketches one offline route', 'Compare which needs the platform could not meet'],
      relatedIdeaIds: ['i-collab-platform', 'i-labdirectory', 'i-mentormatch', 'i-booking'],
      relatedClusterIds: ['c-discovery'],
      status: 'suggested',
    },
    {
      id: HERO_INTERVENTION_ID,
      kind: 'underrepresented_direction',
      title: 'Revisit research shadowing',
      reason: 'Shadowing was proposed independently and nothing descended from it is in the final set.',
      explore: 'Exposure before commitment, which the current concepts assume students already have.',
      instructions: ['Re-read the original submission', 'Name who it serves that the platform does not', 'Draft one version that could run next semester'],
      relatedIdeaIds: ['i-shadowing'],
      relatedClusterIds: ['c-peer'],
      status: 'suggested',
      outcome: {
        idea: idea({
          id: 'i-shadowweeks', title: 'Cross-department shadowing weeks', status: 'new', introducedAt: 'post_intervention',
          description: 'Two weeks each semester when any student may sit in with a lab from another department.',
          intendedUser: 'Students who have never seen research up close', problem: 'Applying requires commitment before any exposure',
          mechanism: 'Labs open fixed visitor slots; no application needed', clusterId: 'c-peer', position: { x: 76, y: 30 }, tags: ['peer', 'exposure'],
        }),
        evolution: evolution('e-revive-shadowing', ['i-shadowing'], 'i-shadowweeks', 'revive', 'intervention', 'post_intervention',
          '2026-01-12T11:50:00Z', 'Revived from the original shadowing submission.'),
      },
    },
    {
      id: 'int-other-user',
      kind: 'alternative_user',
      title: 'Design for faculty instead of students',
      reason: 'Every final concept starts from a student searching for something.',
      explore: 'What stops a research group from taking on an undergraduate at all?',
      instructions: ['Describe a supervisor with no spare time', 'List what an undergraduate costs them', 'Propose one change that lowers that cost'],
      relatedIdeaIds: ['i-collab-platform', 'i-booking'],
      relatedClusterIds: ['c-faculty'],
      status: 'suggested',
    },
  ],
  guardPreviews: [
    {
      id: GUARD_PREVIEW_ID,
      ideaId: 'i-microprojects',
      rewrite: {
        idea: idea({
          id: 'i-microlistings', title: 'Micro-project listings on the platform', originType: 'ai_assisted', status: 'modified',
          introducedAt: 'final', description: 'Micro-projects become a tagged listing type that students search and apply to.',
          intendedUser: 'Platform users', problem: 'Small projects are hard to find',
          mechanism: 'A listing category with matching', clusterId: 'c-discovery', position: { x: 32, y: 44 }, tags: ['platform'],
        }),
        evolution: evolution('e-guard-rewrite', ['i-microprojects'], 'i-microlistings', 'refine', 'ai_rewrite', 'final',
          '2026-01-12T11:40:00Z', 'Suggested rewrite (pre-written sample).'),
      },
      divergent: {
        idea: idea({
          id: 'i-buildsprints', title: 'Problem-first build sprints', originType: 'ai_assisted', status: 'modified',
          introducedAt: 'final', description: 'A department states a problem and mixed teams form around it on the day, with no listings.',
          intendedUser: 'Students from any department', problem: 'Selection happens before students can show anything',
          mechanism: 'Open sprint days hosted by a rotating department', clusterId: 'c-formats', position: { x: 70, y: 72 }, tags: ['format'],
        }),
        evolution: evolution('e-guard-divergent', ['i-microprojects'], 'i-buildsprints', 'refine', 'ai_rewrite', 'final',
          '2026-01-12T11:40:00Z', 'Divergent alternative (pre-written sample).'),
      },
    },
  ],
  parkedDirections: [],
  aiZone: {
    center: { x: 30, y: 40 },
    radius: 15,
    samples: [
      { id: 's-1', text: 'A central portal listing all research openings', position: { x: 28, y: 36 } },
      { id: 's-2', text: 'An AI system that matches students with supervisors', position: { x: 34, y: 38 } },
      { id: 's-3', text: 'A university research marketplace app', position: { x: 30, y: 44 } },
      { id: 's-4', text: 'A searchable database of faculty projects', position: { x: 24, y: 40 } },
      { id: 's-5', text: 'A collaboration platform with skill profiles', position: { x: 36, y: 46 } },
      { id: 's-6', text: 'A newsletter and dashboard of opportunities', position: { x: 22, y: 33 } },
      { id: 's-7', text: 'A mentorship matching feature in a student app', position: { x: 40, y: 33 } },
    ],
  },
  illustrativeSpread: { baseline: 0.71, explored: 0.69, refined: 0.52, final: 0.38, post_intervention: 0.46 },
};
