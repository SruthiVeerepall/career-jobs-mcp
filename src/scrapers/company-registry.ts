import type { CompanyConfig } from '../types.js';
import { BaseScraper } from './base-scraper.js';
import { GreenhouseScraper } from './platforms/greenhouse.js';
import { LeverScraper } from './platforms/lever.js';
import { AshbyScraper } from './platforms/ashby.js';
import { SmartRecruitersScraper } from './platforms/smartrecruiters.js';
import { WorkdayScraper } from './platforms/workday.js';
import { OracleOrcScraper } from './platforms/oracle-orc.js';
import { IcimsScraper } from './platforms/icims.js';
import { IcimsJraScraper } from './platforms/icims-jra.js';
import { PhenomScraper } from './platforms/phenom.js';
import { SuccessFactorsScraper } from './platforms/successfactors.js';
import { AvatureScraper } from './platforms/avature.js';
import { WorkableScraper } from './platforms/workable.js';
import { UkgScraper } from './platforms/ukg.js';
import { JobviteScraper } from './platforms/jobvite.js';
import { BambooHrScraper } from './platforms/bamboohr.js';
import { AdpScraper } from './platforms/adp.js';
import { TaleoScraper } from './platforms/taleo.js';
import { RadancyScraper } from './platforms/radancy.js';
import { EightfoldScraper } from './platforms/eightfold.js';
import { RipplingScraper } from './platforms/rippling.js';
import { CustomPuppeteerScraper } from './platforms/custom-puppeteer.js';
import { AmazonScraper } from './platforms/amazon.js';
import { AppleScraper } from './platforms/apple.js';
import { TeslaScraper } from './platforms/tesla.js';
import { McKinseyScraper } from './platforms/mckinsey.js';
import { AuroraScraper } from './platforms/aurora.js';
import { LinkedInScraper } from './platforms/linkedin.js';
import { SimplyHiredScraper } from './platforms/simplyhired.js';
import { BuiltInScraper } from './platforms/builtin.js';
import { RemoteOKScraper } from './platforms/remoteok.js';
import { RemotiveScraper } from './platforms/remotive.js';
import { WeWorkRemotelyScraper } from './platforms/weworkremotely.js';
import { WorkableJobsScraper } from './platforms/workable-jobs.js';
import { HimalayasScraper } from './platforms/himalayas.js';
import { JobicyScraper } from './platforms/jobicy.js';
import { logger } from '../utils/logger.js';

const PRECONFIGURED: CompanyConfig[] = [
  { name: 'Stripe', slug: 'stripe', careerUrl: 'https://stripe.com/jobs', platform: 'greenhouse', platformIdentifier: 'stripe' },
{ name: 'Airbnb', slug: 'airbnb', careerUrl: 'https://careers.airbnb.com', platform: 'greenhouse', platformIdentifier: 'airbnb' },
{ name: 'Discord', slug: 'discord', careerUrl: 'https://discord.com/jobs', platform: 'greenhouse', platformIdentifier: 'discord' },
{ name: 'GitLab', slug: 'gitlab', careerUrl: 'https://about.gitlab.com/jobs', platform: 'greenhouse', platformIdentifier: 'gitlab' },
{ name: 'Reddit', slug: 'reddit', careerUrl: 'https://www.redditinc.com/careers', platform: 'greenhouse', platformIdentifier: 'reddit' },
{ name: 'Twilio', slug: 'twilio', careerUrl: 'https://www.twilio.com/company/jobs', platform: 'greenhouse', platformIdentifier: 'twilio' },
{ name: 'Pinterest', slug: 'pinterest', careerUrl: 'https://www.pinterestcareers.com', platform: 'greenhouse', platformIdentifier: 'pinterest' },
{ name: 'Instacart', slug: 'instacart', careerUrl: 'https://instacart.careers', platform: 'greenhouse', platformIdentifier: 'instacart' },
{ name: 'Anthropic', slug: 'anthropic', careerUrl: 'https://www.anthropic.com/careers', platform: 'greenhouse', platformIdentifier: 'anthropic' },
{ name: 'Robinhood', slug: 'robinhood', careerUrl: 'https://careers.robinhood.com', platform: 'greenhouse', platformIdentifier: 'robinhood' },
{ name: 'Figma', slug: 'figma', careerUrl: 'https://www.figma.com/careers', platform: 'greenhouse', platformIdentifier: 'figma' },
{ name: 'Databricks', slug: 'databricks', careerUrl: 'https://www.databricks.com/company/careers', platform: 'greenhouse', platformIdentifier: 'databricks' },
// Netflix left Lever; jobs.netflix.com now redirects to its Eightfold site.
{ name: 'Netflix', slug: 'netflix', careerUrl: 'https://explore.jobs.netflix.net/careers', platform: 'eightfold', platformIdentifier: 'explore.jobs.netflix.net|netflix.com' },
{ name: 'Linear', slug: 'linear', careerUrl: 'https://linear.app/careers', platform: 'ashby', platformIdentifier: 'linear' },
{ name: 'PostHog', slug: 'posthog', careerUrl: 'https://posthog.com/careers', platform: 'ashby', platformIdentifier: 'posthog' },
{ name: 'Ramp', slug: 'ramp', careerUrl: 'https://ramp.com/careers', platform: 'ashby', platformIdentifier: 'ramp' },
{ name: 'Visa', slug: 'visa', careerUrl: 'https://corporate.visa.com/en/jobs', platform: 'smartrecruiters', platformIdentifier: 'Visa' },
{ name: 'Bosch', slug: 'bosch', careerUrl: 'https://www.bosch.com/careers', platform: 'smartrecruiters', platformIdentifier: 'BoschGroup' },
{ name: 'Salesforce', slug: 'salesforce', careerUrl: 'https://careers.salesforce.com', platform: 'workday', platformIdentifier: 'salesforce|wd12|External_Career_Site' },
{ name: 'Adobe', slug: 'adobe', careerUrl: 'https://careers.adobe.com', platform: 'workday', platformIdentifier: 'adobe|wd5|external_experienced' },
{ name: 'JPMorgan Chase', slug: 'jpmorgan', careerUrl: 'https://careers.jpmorganchase.com', platform: 'oracle-orc', platformIdentifier: 'jpmc.fa.oraclecloud.com|CX_1001' },
{ name: 'Citi', slug: 'citi', careerUrl: 'https://jobs.citi.com', platform: 'workday', platformIdentifier: 'citi|wd5|2' },
{ name: 'NVIDIA', slug: 'nvidia', careerUrl: 'https://www.nvidia.com/en-us/about-nvidia/careers', platform: 'workday', platformIdentifier: 'nvidia|wd5|NVIDIAExternalCareerSite' },
{ name: "Pure Storage", slug: 'pure-storage', careerUrl: "https://www.purestorage.com/company/careers.html", platform: 'greenhouse', platformIdentifier: "purestorage" },
{ name: "Cloudflare", slug: 'cloudflare', careerUrl: "https://www.cloudflare.com/careers", platform: 'greenhouse', platformIdentifier: "cloudflare" },
{ name: "Fastly", slug: 'fastly', careerUrl: "https://www.fastly.com/about/careers", platform: 'greenhouse', platformIdentifier: "fastly" },
{ name: "Zscaler", slug: 'zscaler', careerUrl: "https://www.zscaler.com/careers", platform: 'greenhouse', platformIdentifier: "zscaler" },
{ name: "Tenable", slug: 'tenable', careerUrl: "https://careers.tenable.com", platform: 'greenhouse', platformIdentifier: "tenableinc" },
{ name: "BeyondTrust", slug: 'beyondtrust', careerUrl: "https://www.beyondtrust.com/careers", platform: 'greenhouse', platformIdentifier: "beyondtrust" },
{ name: "Okta", slug: 'okta', careerUrl: "https://www.okta.com/company/careers", platform: 'greenhouse', platformIdentifier: "okta" },
{ name: "Ping Identity", slug: 'ping-identity', careerUrl: "https://www.pingidentity.com/en/company/careers.html", platform: 'greenhouse', platformIdentifier: "pingidentity" },
{ name: "Recorded Future", slug: 'recorded-future', careerUrl: "https://www.recordedfuture.com/careers", platform: 'greenhouse', platformIdentifier: "recordedfuture" },
{ name: "Exabeam", slug: 'exabeam', careerUrl: "https://www.exabeam.com/company/careers", platform: 'greenhouse', platformIdentifier: "exabeam" },
{ name: "JetBrains", slug: 'jetbrains', careerUrl: "https://www.jetbrains.com/careers", platform: 'greenhouse', platformIdentifier: "jetbrains" },
{ name: "New Relic", slug: 'new-relic', careerUrl: "https://newrelic.com/about/careers", platform: 'greenhouse', platformIdentifier: "newrelic" },
{ name: "PagerDuty", slug: 'pagerduty', careerUrl: "https://www.pagerduty.com/careers", platform: 'greenhouse', platformIdentifier: "pagerduty" },
{ name: "CircleCI", slug: 'circleci', careerUrl: "https://circleci.com/careers", platform: 'greenhouse', platformIdentifier: "circleci" },
{ name: "Fivetran", slug: 'fivetran', careerUrl: "https://www.fivetran.com/careers", platform: 'greenhouse', platformIdentifier: "fivetran" },
// dbt Labs removed — merged with Fivetran; getdbt.com/about-us/careers now links every
// role to fivetran.com/careers/job?gh_jid=…, i.e. the `fivetran` Greenhouse board already
// in this registry. Re-adding it would double-count the same postings.
{ name: "SAS Institute", slug: 'sas-institute', careerUrl: "https://www.sas.com/en_us/careers.html", platform: 'greenhouse', platformIdentifier: "sas" },
{ name: "Sisense", slug: 'sisense', careerUrl: "https://www.sisense.com/careers", platform: 'ashby', platformIdentifier: 'sisense' },
{ name: "Grafana Labs", slug: 'grafana-labs', careerUrl: "https://grafana.com/about/careers", platform: 'greenhouse', platformIdentifier: "grafanalabs" },
{ name: "Amplitude", slug: 'amplitude', careerUrl: "https://amplitude.com/careers", platform: 'ashby', platformIdentifier: "amplitude" },
{ name: "Scale AI", slug: 'scale-ai', careerUrl: "https://scale.com/careers", platform: 'greenhouse', platformIdentifier: "scaleai" },
{ name: "C3.ai", slug: 'c3-ai', careerUrl: "https://c3.ai/careers", platform: 'greenhouse', platformIdentifier: "c3ascend" },
{ name: "AssemblyAI", slug: 'assemblyai', careerUrl: "https://www.assemblyai.com/careers", platform: 'greenhouse', platformIdentifier: "assemblyai" },
{ name: "Duolingo", slug: 'duolingo', careerUrl: "https://careers.duolingo.com", platform: 'greenhouse', platformIdentifier: "duolingo" },
{ name: "StockX", slug: 'stockx', careerUrl: "https://stockx.com/careers", platform: 'greenhouse', platformIdentifier: "stockx" },
{ name: "Take-Two Interactive", slug: 'take-two-interactive', careerUrl: "https://www.take2games.com/careers", platform: 'greenhouse', platformIdentifier: "taketwo" },
{ name: "Epic Games", slug: 'epic-games', careerUrl: "https://www.epicgames.com/site/en-US/careers", platform: 'greenhouse', platformIdentifier: "epicgames" },
{ name: "Riot Games", slug: 'riot-games', careerUrl: "https://www.riotgames.com/en/work-with-us", platform: 'greenhouse', platformIdentifier: "riotgames" },
{ name: "Roblox", slug: 'roblox', careerUrl: "https://corp.roblox.com/careers", platform: 'greenhouse', platformIdentifier: "roblox" },
{ name: "Ubiquiti", slug: 'ubiquiti', careerUrl: "https://www.ui.com/careers", platform: 'greenhouse', platformIdentifier: "ubiquiti" },
{ name: "Oscar Health", slug: 'oscar-health', careerUrl: "https://www.hioscar.com/careers", platform: 'greenhouse', platformIdentifier: "oscar" },
{ name: "Clover Health", slug: 'clover-health', careerUrl: "https://www.cloverhealth.com/en/careers", platform: 'greenhouse', platformIdentifier: "cloverhealth" },
{ name: "Doximity", slug: 'doximity', careerUrl: "https://work.doximity.com", platform: 'greenhouse', platformIdentifier: "doximity" },
{ name: "Inovalon", slug: 'inovalon', careerUrl: "https://www.inovalon.com/careers", platform: 'ashby', platformIdentifier: "inovalon" },
{ name: "Natera", slug: 'natera', careerUrl: "https://www.natera.com/careers", platform: 'greenhouse', platformIdentifier: "natera" },
{ name: "Block", slug: 'block', careerUrl: "https://block.xyz/careers", platform: 'greenhouse', platformIdentifier: "block" },
{ name: "Affirm", slug: 'affirm', careerUrl: "https://www.affirm.com/careers", platform: 'greenhouse', platformIdentifier: "affirm" },
{ name: "Chime", slug: 'chime', careerUrl: "https://www.chime.com/careers", platform: 'greenhouse', platformIdentifier: "chime" },
{ name: "SoFi", slug: 'sofi', careerUrl: "https://www.sofi.com/careers", platform: 'greenhouse', platformIdentifier: "sofi" },
{ name: "Betterment", slug: 'betterment', careerUrl: "https://www.betterment.com/careers", platform: 'greenhouse', platformIdentifier: "betterment" },
{ name: "CoStar Group", slug: 'costar-group', careerUrl: "https://careers.costargroup.com", platform: 'greenhouse', platformIdentifier: "costar" },
{ name: "Flexport", slug: 'flexport', careerUrl: "https://www.flexport.com/careers", platform: 'greenhouse', platformIdentifier: "flexport" },
{ name: "project44", slug: 'project44', careerUrl: "https://www.project44.com/careers", platform: 'greenhouse', platformIdentifier: "project44" },
{ name: "FourKites", slug: 'fourkites', careerUrl: "https://www.fourkites.com/careers", platform: 'greenhouse', platformIdentifier: "fourkites" },
// Udemy: Greenhouse board 'udemy' is gone (404, 2026-12-06) and about.udemy.com/careers now sends
// its job search to careers.coursera.com; the Coursera entry covers that employer.
{ name: "DataCamp", slug: 'datacamp', careerUrl: "https://www.datacamp.com/jobs", platform: 'greenhouse', platformIdentifier: "datacamp" },
{ name: "Greenhouse", slug: 'greenhouse', careerUrl: "https://www.greenhouse.com/careers", platform: 'greenhouse', platformIdentifier: "greenhouse" },
{ name: "Gusto", slug: 'gusto', careerUrl: "https://gusto.com/about/careers", platform: 'greenhouse', platformIdentifier: "gusto" },
{ name: "Justworks", slug: 'justworks', careerUrl: "https://www.justworks.com/careers", platform: 'greenhouse', platformIdentifier: "justworks" },
// Root moved off Greenhouse to the Rippling ATS.
{ name: "Root Insurance", slug: 'root-insurance', careerUrl: "https://www.joinroot.com/careers", platform: 'rippling', platformIdentifier: "joinroot" },
{ name: "Hippo Insurance", slug: 'hippo-insurance', careerUrl: "https://www.hippo.com/careers", platform: 'greenhouse', platformIdentifier: "hippo70" },
{ name: "Ethos Life", slug: 'ethos-life', careerUrl: "https://www.ethoslife.com/careers", platform: 'greenhouse', platformIdentifier: "ethoslife" },
{ name: "Coalition Inc.", slug: 'coalition-inc', careerUrl: "https://www.coalitioninc.com/careers", platform: 'greenhouse', platformIdentifier: "coalition" },
{ name: "At-Bay", slug: 'at-bay', careerUrl: "https://www.at-bay.com/careers", platform: 'greenhouse', platformIdentifier: "atbay" },
{ name: "New York Life", slug: 'new-york-life', careerUrl: "https://careers.newyorklife.com", platform: 'greenhouse', platformIdentifier: "new" },
{ name: "SpaceX", slug: 'spacex', careerUrl: "https://www.spacex.com/careers", platform: 'greenhouse', platformIdentifier: "spacex" },
{ name: "Rocket Lab", slug: 'rocket-lab', careerUrl: "https://www.rocketlabusa.com/careers", platform: 'greenhouse', platformIdentifier: "rocketlab" },
{ name: "Planet Labs", slug: 'planet-labs', careerUrl: "https://www.planet.com/company/careers", platform: 'greenhouse', platformIdentifier: "planetlabs" },
{ name: "General Dynamics", slug: 'general-dynamics', careerUrl: "https://www.gd.com/careers", platform: 'greenhouse', platformIdentifier: "general" },
{ name: "Accela", slug: 'accela', careerUrl: "https://www.accela.com/company/careers", platform: 'greenhouse', platformIdentifier: "accela" },
{ name: "Esri", slug: 'esri', careerUrl: "https://www.esri.com/en-us/about/careers", platform: 'greenhouse', platformIdentifier: "esri" },
{ name: "Lucidchart", slug: 'lucidchart', careerUrl: "https://www.lucid.co/careers", platform: 'greenhouse', platformIdentifier: "lucidsoftware" },
{ name: "Everlaw", slug: 'everlaw', careerUrl: "https://www.everlaw.com/careers", platform: 'greenhouse', platformIdentifier: "everlaw" },
{ name: "Sage Intacct", slug: 'sage-intacct', careerUrl: "https://www.sage.com/en-us/company/careers", platform: 'smartrecruiters', platformIdentifier: 'sageintacct' },
{ name: "Bill.com", slug: 'bill-com', careerUrl: "https://www.bill.com/careers", platform: 'greenhouse', platformIdentifier: "billcom" },
{ name: "Upstart", slug: 'upstart', careerUrl: "https://www.upstart.com/careers", platform: 'greenhouse', platformIdentifier: "upstart" },
{ name: "Waymo", slug: 'waymo', careerUrl: "https://waymo.com/careers", platform: 'greenhouse', platformIdentifier: "waymo" },
// Aurora runs Ashby underneath, but its Ashby board is not public — see aurora.ts.
{ name: "Aurora Innovation", slug: 'aurora-innovation', careerUrl: "https://aurora.tech/careers", platform: 'aurora' },
{ name: "Nuro", slug: 'nuro', careerUrl: "https://www.nuro.ai/careers", platform: 'greenhouse', platformIdentifier: "nuro" },
{ name: "Peloton", slug: 'peloton', careerUrl: "https://careers.onepeloton.com", platform: 'greenhouse', platformIdentifier: "peloton" },
{ name: "Modern Health", slug: 'modern-health', careerUrl: "https://www.modernhealth.com/careers", platform: 'greenhouse', platformIdentifier: "modernhealth" },
{ name: "Talkspace", slug: 'talkspace', careerUrl: "https://www.talkspace.com/careers", platform: 'greenhouse', platformIdentifier: "talkspacetherapist" },
{ name: "BetterHelp", slug: 'betterhelp', careerUrl: "https://www.betterhelp.com/careers", platform: 'greenhouse', platformIdentifier: "betterhelpcom" },
{ name: "TCS", slug: 'tcs', careerUrl: "https://www.tcs.com/careers", platform: 'greenhouse', platformIdentifier: "tcs" },
{ name: "Appian", slug: 'appian', careerUrl: "https://www.appian.com/careers", platform: 'greenhouse', platformIdentifier: "appian" },
{ name: "Wasabi", slug: 'wasabi', careerUrl: "https://wasabi.com/company/careers", platform: 'greenhouse', platformIdentifier: "wasabi" },
{ name: "Five9", slug: 'five9', careerUrl: "https://www.five9.com/about/careers", platform: 'greenhouse', platformIdentifier: "five9" },
{ name: "NICE", slug: 'nice', careerUrl: "https://www.nice.com/about/careers", platform: 'greenhouse', platformIdentifier: "nice" },
{ name: "Vonage", slug: 'vonage', careerUrl: "https://www.vonage.com/careers", platform: 'greenhouse', platformIdentifier: "vonage" },
{ name: "Monzo", slug: 'monzo', careerUrl: "https://monzo.com/careers", platform: 'greenhouse', platformIdentifier: "monzo" },
{ name: "Palantir Technologies", slug: 'palantir-technologies', careerUrl: "https://www.palantir.com/careers", platform: 'lever', platformIdentifier: "palantir" },
{ name: "Veeva Systems", slug: 'veeva-systems', careerUrl: "https://careers.veeva.com", platform: 'lever', platformIdentifier: "veeva" },
// Atlassian removed — left Lever for a self-hosted board. Its listings come from
// www.atlassian.com/gateway/api/graphql, and the documented REST endpoints
// (/endpoints/careers/listings) answer 401 "authorization header missing".
{ name: "Wealthfront", slug: 'wealthfront', careerUrl: "https://www.wealthfront.com/careers", platform: 'lever', platformIdentifier: "wealthfront" },
// Buildium removed — buildium.com/about/careers is a 404; hiring moved to parent
// RealPage on iCIMS, and both `realpage` and `buildium` return 0 jobs through IcimsScraper.
{ name: "Blue Yonder", slug: 'blue-yonder', careerUrl: "https://blueyonder.com/about/careers", platform: 'lever', platformIdentifier: "blue" },
{ name: "Coupa Software", slug: 'coupa-software', careerUrl: "https://www.coupa.com/company/careers", platform: 'lever', platformIdentifier: "coupa" },
{ name: "TriNet", slug: 'trinet', careerUrl: "https://www.trinet.com/about-us/careers", platform: 'lever', platformIdentifier: "trinet" },
{ name: "MetLife", slug: 'metlife', careerUrl: "https://www.metlifecareers.com/en_US/ml", platform: 'avature', platformIdentifier: "www.metlifecareers.com|en_US/ml" },
{ name: "Blue Origin", slug: 'blue-origin', careerUrl: "https://www.blueorigin.com/careers", platform: 'lever', platformIdentifier: "blueorigin" },
{ name: "Zoox", slug: 'zoox', careerUrl: "https://zoox.com/careers", platform: 'lever', platformIdentifier: "zoox" },
{ name: "Lyra Health", slug: 'lyra-health', careerUrl: "https://www.lyrahealth.com/careers", platform: 'lever', platformIdentifier: "lyrahealth" },
{ name: "Wiz", slug: 'wiz', careerUrl: "https://www.wiz.io/careers", platform: 'greenhouse', platformIdentifier: 'wizinc' },
{ name: "Applied Materials", slug: 'applied-materials', careerUrl: "https://careers.appliedmaterials.com", platform: 'workday', platformIdentifier: 'amat|wd1|External' },
{ name: "Docker", slug: 'docker', careerUrl: "https://www.docker.com/careers", platform: 'ashby', platformIdentifier: "docker" },
{ name: "Airbyte", slug: 'airbyte', careerUrl: "https://airbyte.com/careers", platform: 'ashby', platformIdentifier: "airbyte" },
{ name: "FullStory", slug: 'fullstory', careerUrl: "https://www.fullstory.com/careers", platform: 'ashby', platformIdentifier: "fullstory" },
{ name: "Deepgram", slug: 'deepgram', careerUrl: "https://deepgram.com/company/careers", platform: 'ashby', platformIdentifier: "Deepgram" },
{ name: "Pinecone", slug: 'pinecone', careerUrl: "https://www.pinecone.io/careers", platform: 'ashby', platformIdentifier: "pinecone" },
{ name: "Bumble", slug: 'bumble', careerUrl: "https://team.bumble.com", platform: 'ashby', platformIdentifier: 'bumbleinc' },
{ name: "Lumen Technologies", slug: 'lumen-technologies', careerUrl: "https://jobs.lumen.com", platform: 'ashby', platformIdentifier: "lumen" },
{ name: "Acorns", slug: 'acorns', careerUrl: "https://www.acorns.com/careers", platform: 'ashby', platformIdentifier: "acorns" },
{ name: "Instructure", slug: 'instructure', careerUrl: "https://www.instructure.com/careers", platform: 'ashby', platformIdentifier: "instructure" },
{ name: "Lemonade", slug: 'lemonade', careerUrl: "https://makers.lemonade.com", platform: 'ashby', platformIdentifier: "lemonade" },
{ name: "Kin Insurance", slug: 'kin-insurance', careerUrl: "https://www.kin.com/careers", platform: 'ashby', platformIdentifier: "kin" },
{ name: "Bestow", slug: 'bestow', careerUrl: "https://bestow.com/careers", platform: 'ashby', platformIdentifier: "bestow" },
{ name: "OpenGov", slug: 'opengov', careerUrl: "https://opengov.com/careers", platform: 'ashby', platformIdentifier: "opengov" },
{ name: "Ironclad", slug: 'ironclad', careerUrl: "https://ironcladapp.com/careers", platform: 'ashby', platformIdentifier: "ironcladhq" },
{ name: "Xero", slug: 'xero', careerUrl: "https://www.xero.com/us/about/careers", platform: 'ashby', platformIdentifier: "xero" },
{ name: "Expensify", slug: 'expensify', careerUrl: "https://we.are.expensify.com", platform: 'ashby', platformIdentifier: "expensify" },
{ name: "Workday", slug: 'workday', careerUrl: "https://www.workday.com/en-us/company/careers.html", platform: 'workday', platformIdentifier: "workday|wd5|Workday" },
{ name: "Rackspace", slug: 'rackspace', careerUrl: "https://www.rackspace.com/talent", platform: 'workday', platformIdentifier: "rackspace|wd1|External" },
{ name: "Qualys", slug: 'qualys', careerUrl: "https://www.qualys.com/company/careers", platform: 'workday', platformIdentifier: "qualys|wd5|Careers" },
{ name: "Micron Technology", slug: 'micron-technology', careerUrl: "https://careers.micron.com", platform: 'workday', platformIdentifier: "micron|wd1|External" },
{ name: "KLA Corporation", slug: 'kla-corporation', careerUrl: "https://careers.kla.com", platform: 'workday', platformIdentifier: "kla|wd1|Search" },
{ name: "Zebra Technologies", slug: 'zebra-technologies', careerUrl: "https://careers.zebra.com", platform: 'workday', platformIdentifier: "zebra|wd501|Zebra_careers" },
{ name: "Red Hat", slug: 'red-hat', careerUrl: "https://www.redhat.com/en/jobs", platform: 'workday', platformIdentifier: "redhat|wd5|jobs" },
{ name: "Alteryx", slug: 'alteryx', careerUrl: "https://www.alteryx.com/careers", platform: 'workday', platformIdentifier: "alteryx|wd108|AlteryxCareers" },
{ name: "Epicor", slug: 'epicor', careerUrl: "https://www.epicor.com/en-us/careers", platform: 'workday', platformIdentifier: "epicorsoftware|wd5|epicorjobs" },
{ name: "PTC", slug: 'ptc', careerUrl: "https://www.ptc.com/en/careers", platform: 'workday', platformIdentifier: "ptc|wd1|PTC" },
{ name: "T-Mobile", slug: 't-mobile', careerUrl: "https://careers.t-mobile.com", platform: 'workday', platformIdentifier: "tmobile|wd1|External" },
{ name: "F5 Networks", slug: 'f5-networks', careerUrl: "https://www.f5.com/company/careers", platform: 'workday', platformIdentifier: "ffive|wd5|f5jobs" },
{ name: "Elevance Health", slug: 'elevance-health', careerUrl: "https://careers.elevancehealth.com", platform: 'workday', platformIdentifier: "elevancehealth|wd1|ANT" },
{ name: "Cigna", slug: 'cigna', careerUrl: "https://jobs.cigna.com", platform: 'workday', platformIdentifier: "cigna|wd5|cignacareers" },
{ name: "Blue Cross Blue Shield", slug: 'blue-cross-blue-shield', careerUrl: "https://www.bcbs.com/careers", platform: 'workday', platformIdentifier: "bcbsa|wd1|Careers" },
{ name: "Highmark Health", slug: 'highmark-health', careerUrl: "https://careers.highmarkhealth.org", platform: 'workday', platformIdentifier: "highmarkhealth|wd1|highmark" },
{ name: "UPMC Health Plan", slug: 'upmc-health-plan', careerUrl: "https://careers.upmc.com", platform: 'workday', platformIdentifier: "gohealthuc|wd12|External" },
{ name: "Intel", slug: 'intel', careerUrl: "https://www.intel.com/content/www/us/en/jobs/jobs-at-intel.html", platform: 'workday', platformIdentifier: "intel|wd1|External" },
{ name: "Devoted Health", slug: 'devoted-health', careerUrl: "https://www.devoted.com/careers", platform: 'workday', platformIdentifier: "devoted|wd1|Devoted" },
{ name: "Allscripts", slug: 'allscripts', careerUrl: "https://www.allscripts.com/careers", platform: 'workday', platformIdentifier: "veradigm|wd12|VR" },
{ name: "NextGen Healthcare", slug: 'nextgen-healthcare', careerUrl: "https://www.nextgen.com/company/careers", platform: 'workday', platformIdentifier: "nextgen|wd5|NextGen_Careers" },
{ name: "Teladoc Health", slug: 'teladoc-health', careerUrl: "https://careers.teladochealth.com", platform: 'workday', platformIdentifier: "teladoc|wd503|teladochealth_is_hiring" },
{ name: "Exact Sciences", slug: 'exact-sciences', careerUrl: "https://careers.exactsciences.com", platform: 'workday', platformIdentifier: "exactsciences|wd1|Exact_Sciences" },
{ name: "Illumina", slug: 'illumina', careerUrl: "https://www.illumina.com/company/careers.html", platform: 'workday', platformIdentifier: "illumina|wd1|illumina-careers" },
{ name: "Bank of America", slug: 'bank-of-america', careerUrl: "https://careers.bankofamerica.com", platform: 'workday', platformIdentifier: "ghr|wd1|lateral-us" },
{ name: "U.S. Bancorp", slug: 'u-s-bancorp', careerUrl: "https://careers.usbank.com", platform: 'workday', platformIdentifier: "usbank|wd1|US_Bank_Careers" },
{ name: "Capital One", slug: 'capital-one', careerUrl: "https://www.capitalonecareers.com", platform: 'workday', platformIdentifier: 'capitalone|wd12|Capital_One' },
{ name: "TD Bank", slug: 'td-bank', careerUrl: "https://jobs.td.com", platform: 'workday', platformIdentifier: "td|wd3|TD_Bank_Careers" },
{ name: "FIS", slug: 'fis', careerUrl: "https://careers.fisglobal.com", platform: 'workday', platformIdentifier: "fis|wd5|SearchJobs" },
{ name: "Western Union", slug: 'western-union', careerUrl: "https://careers.westernunion.com", platform: 'workday', platformIdentifier: "westernunion|wd5|WesternUnionJobs" },
{ name: "FleetCor", slug: 'fleetcor', careerUrl: "https://www.fleetcor.com/careers", platform: 'workday', platformIdentifier: "corpay|wd103|Ext_001" },
{ name: "Nasdaq", slug: 'nasdaq', careerUrl: "https://www.nasdaq.com/about/careers", platform: 'workday', platformIdentifier: "nasdaq|wd1|Global_External_Site" },
{ name: "Zillow", slug: 'zillow', careerUrl: "https://careers.zillowgroup.com", platform: 'workday', platformIdentifier: "zillow|wd5|Zillow_Group_External" },
{ name: "MRI Software", slug: 'mri-software', careerUrl: "https://www.mrisoftware.com/careers", platform: 'workday', platformIdentifier: "mrisoftware|wd501|External_CareerSite" },
{ name: "J.B. Hunt", slug: 'j-b-hunt', careerUrl: "https://careers.jbhunt.com", platform: 'workday', platformIdentifier: "jbhunt|wd501|Careers" },
{ name: "Pluralsight", slug: 'pluralsight', careerUrl: "https://www.pluralsight.com/careers", platform: 'workday', platformIdentifier: "pluralsight|wd1|Careers" },
{ name: "DXC Technology", slug: 'dxc-technology', careerUrl: "https://careers.dxc.com", platform: 'workday', platformIdentifier: "dxctechnology|wd1|DXCJobs" },
{ name: "Leidos", slug: 'leidos', careerUrl: "https://careers.leidos.com", platform: 'workday', platformIdentifier: "leidos|wd5|External" },
{ name: "Booz Allen Hamilton", slug: 'booz-allen-hamilton', careerUrl: "https://careers.boozallen.com", platform: 'workday', platformIdentifier: "bah|wd1|BAH_Jobs" },
{ name: "Unisys", slug: 'unisys', careerUrl: "https://www.unisys.com/careers", platform: 'workday', platformIdentifier: "unisys|wd5|External" },
{ name: "Travelers", slug: 'travelers', careerUrl: "https://careers.travelers.com", platform: 'workday', platformIdentifier: "travelers|wd5|External" },
{ name: "Unum Group", slug: 'unum-group', careerUrl: "https://careers.unum.com", platform: 'workday', platformIdentifier: "unum|wd1|External" },
{ name: "Boeing", slug: 'boeing', careerUrl: "https://jobs.boeing.com", platform: 'workday', platformIdentifier: "boeing|wd1|EXTERNAL_CAREERS" },
{ name: "Thomson Reuters", slug: 'thomson-reuters', careerUrl: "https://careers.thomsonreuters.com", platform: 'workday', platformIdentifier: "thomsonreuters|wd5|External_Career_Site" },
{ name: "LexisNexis", slug: 'lexisnexis', careerUrl: "https://www.lexisnexis.com/en-us/about-us/careers.page", platform: 'workday', platformIdentifier: "relx|wd3|LexisNexisLegal" },
{ name: "Relativity", slug: 'relativity', careerUrl: "https://www.relativity.com/careers", platform: 'workday', platformIdentifier: "kcura|wd1|External_Career_Site" },
{ name: "S&P Global", slug: 's-p-global', careerUrl: "https://careers.spglobal.com", platform: 'workday', platformIdentifier: "spgi|wd5|SPGI_Careers" },
{ name: "Asana", slug: 'asana', careerUrl: "https://asana.com/jobs", platform: 'greenhouse', platformIdentifier: "asana" },
{ name: "Dropbox", slug: 'dropbox', careerUrl: "https://jobs.dropbox.com", platform: 'greenhouse', platformIdentifier: "dropbox" },
{ name: "MongoDB", slug: 'mongodb', careerUrl: "https://www.mongodb.com/careers", platform: 'greenhouse', platformIdentifier: "mongodb" },
{ name: "Vercel", slug: 'vercel', careerUrl: "https://vercel.com/careers", platform: 'greenhouse', platformIdentifier: "vercel" },
{ name: "Netlify", slug: 'netlify', careerUrl: "https://www.netlify.com/careers", platform: 'greenhouse', platformIdentifier: "netlify" },
{ name: "Algolia", slug: 'algolia', careerUrl: "https://www.algolia.com/careers", platform: 'greenhouse', platformIdentifier: "algolia" },
{ name: "Honeycomb", slug: 'honeycomb', careerUrl: "https://www.honeycomb.io/careers", platform: 'greenhouse', platformIdentifier: "honeycomb" },
{ name: "Cribl", slug: 'cribl', careerUrl: "https://cribl.io/about/careers", platform: 'greenhouse', platformIdentifier: "cribl" },
{ name: "Cockroach Labs", slug: 'cockroach-labs', careerUrl: "https://www.cockroachlabs.com/careers", platform: 'greenhouse', platformIdentifier: "cockroachlabs" },
{ name: "PlanetScale", slug: 'planetscale', careerUrl: "https://planetscale.com/careers", platform: 'greenhouse', platformIdentifier: "planetscale" },
{ name: "Sumo Logic", slug: 'sumo-logic', careerUrl: "https://www.sumologic.com/careers", platform: 'greenhouse', platformIdentifier: "sumologic" },
{ name: "Materialize", slug: 'materialize', careerUrl: "https://materialize.com/careers", platform: 'ashby', platformIdentifier: "materialize" },
{ name: "ZoomInfo", slug: 'zoominfo', careerUrl: "https://www.zoominfo.com/about/careers", platform: 'greenhouse', platformIdentifier: "zoominfo" },
// Apollo.io moved from Greenhouse ('apolloio', 404) to Ashby (2026-12-06).
{ name: "Apollo.io", slug: 'apollo-io', careerUrl: "https://www.apollo.io/careers", platform: 'ashby', platformIdentifier: "apollo" },
// HubSpot: Greenhouse boards 'hubspot' and 'hubspotjobs' both 404 (2026-10-16), and hubspot.com's own
// careers GraphQL (wtcfns.hubspot.com/careers/graphql) answers "Job not found" — it carries no dates
// either. hubspot.wd1 exists but is internal: every site name, even a bogus one, gets 401
// "system account". Re-check for a new public board before re-adding.
{ name: "Pendo", slug: 'pendo', careerUrl: "https://www.pendo.io/careers", platform: 'greenhouse', platformIdentifier: "pendo" },
{ name: "Hex Technologies", slug: 'hex-technologies', careerUrl: "https://hex.tech/careers", platform: 'ashby', platformIdentifier: "hex" },
{ name: "Inflection AI", slug: 'inflection-ai', careerUrl: "https://inflection.ai/careers", platform: 'greenhouse', platformIdentifier: "inflectionai" },
{ name: "Together AI", slug: 'together-ai', careerUrl: "https://www.together.ai/careers", platform: 'greenhouse', platformIdentifier: "togetherai" },
{ name: "Fireworks AI", slug: 'fireworks-ai', careerUrl: "https://fireworks.ai/careers", platform: 'ashby', platformIdentifier: "fireworks" },
{ name: "Labelbox", slug: 'labelbox', careerUrl: "https://labelbox.com/careers", platform: 'greenhouse', platformIdentifier: "labelbox" },
{ name: "Stability AI", slug: 'stability-ai', careerUrl: "https://stability.ai/careers", platform: 'greenhouse', platformIdentifier: "stabilityai" },
{ name: "Sourcegraph", slug: 'sourcegraph', careerUrl: "https://about.sourcegraph.com/jobs", platform: 'greenhouse', platformIdentifier: "sourcegraph91" },
{ name: "Tailscale", slug: 'tailscale', careerUrl: "https://tailscale.com/careers", platform: 'greenhouse', platformIdentifier: "tailscale" },
{ name: "Buildkite", slug: 'buildkite', careerUrl: "https://buildkite.com/about/jobs", platform: 'greenhouse', platformIdentifier: "buildkite" },
{ name: "Bitwarden", slug: 'bitwarden', careerUrl: "https://bitwarden.com/careers", platform: 'greenhouse', platformIdentifier: "bitwarden" },
{ name: "LastPass", slug: 'lastpass', careerUrl: "https://www.lastpass.com/about-us/careers", platform: 'greenhouse', platformIdentifier: "lastpass" },
{ name: "Veracode", slug: 'veracode', careerUrl: "https://www.veracode.com/careers", platform: 'greenhouse', platformIdentifier: "veracode" },
// Abnormal Security is now Abnormal AI: Greenhouse 'abnormalsecurity' 404, jobs on Ashby board 'abnormal.ai' (2026-12-06).
{ name: "Abnormal AI", slug: 'abnormal-security', careerUrl: "https://abnormal.ai/careers", platform: 'ashby', platformIdentifier: "abnormal.ai" },
{ name: "Censys", slug: 'censys', careerUrl: "https://censys.com/careers", platform: 'greenhouse', platformIdentifier: "censys" },
{ name: "Tines", slug: 'tines', careerUrl: "https://www.tines.com/careers", platform: 'greenhouse', platformIdentifier: "tines" },
{ name: "Pie Insurance", slug: 'pie-insurance', careerUrl: "https://pieinsurance.com/careers", platform: 'greenhouse', platformIdentifier: "pieinsurance" },
{ name: "Carta", slug: 'carta', careerUrl: "https://carta.com/careers", platform: 'greenhouse', platformIdentifier: "carta" },
{ name: "Mercury", slug: 'mercury', careerUrl: "https://mercury.com/jobs", platform: 'greenhouse', platformIdentifier: "mercury" },
{ name: "Public.com", slug: 'public-com', careerUrl: "https://public.com/careers", platform: 'greenhouse', platformIdentifier: "public" },
{ name: "LendingTree", slug: 'lendingtree', careerUrl: "https://www.lendingtree.com/careers", platform: 'greenhouse', platformIdentifier: "lendingtree" },
{ name: "LPL Financial", slug: 'lpl-financial', careerUrl: "https://lpl.wd1.myworkdayjobs.com", platform: 'greenhouse', platformIdentifier: "lpl" },
{ name: "Gemini", slug: 'gemini', careerUrl: "https://www.gemini.com/careers", platform: 'greenhouse', platformIdentifier: "gemini" },
{ name: "Fireblocks", slug: 'fireblocks', careerUrl: "https://www.fireblocks.com/careers", platform: 'greenhouse', platformIdentifier: "fireblocks" },
{ name: "Neon", slug: 'neon', careerUrl: "https://neon.tech/careers", platform: 'lever', platformIdentifier: "neon" },
{ name: "Sonatype", slug: 'sonatype', careerUrl: "https://www.sonatype.com/company/careers", platform: 'lever', platformIdentifier: "sonatype" },
{ name: "Outreach", slug: 'outreach', careerUrl: "https://www.outreach.io/company/careers", platform: 'lever', platformIdentifier: "outreach" },
{ name: "Secureframe", slug: 'secureframe', careerUrl: "https://secureframe.com/careers", platform: 'ashby', platformIdentifier: "secureframe" },
{ name: "Greenlight", slug: 'greenlight', careerUrl: "https://greenlight.com/careers", platform: 'lever', platformIdentifier: "greenlight" },
{ name: "Anchorage Digital", slug: 'anchorage-digital', careerUrl: "https://www.anchorage.com/careers", platform: 'lever', platformIdentifier: "anchorage" },
{ name: "Confluent", slug: 'confluent', careerUrl: "https://www.confluent.io/careers", platform: 'ashby', platformIdentifier: "confluent" },
{ name: "Supabase", slug: 'supabase', careerUrl: "https://supabase.com/careers", platform: 'ashby', platformIdentifier: "supabase" },
{ name: "Sentry", slug: 'sentry', careerUrl: "https://sentry.io/careers", platform: 'ashby', platformIdentifier: "sentry" },
{ name: "Perplexity", slug: 'perplexity', careerUrl: "https://www.perplexity.ai/hub/careers", platform: 'ashby', platformIdentifier: "perplexity" },
{ name: "Modal Labs", slug: 'modal-labs', careerUrl: "https://modal.com/careers", platform: 'ashby', platformIdentifier: "modal" },
{ name: "Anyscale", slug: 'anyscale', careerUrl: "https://www.anyscale.com/careers", platform: 'ashby', platformIdentifier: "anyscale" },
{ name: "Roboflow", slug: 'roboflow', careerUrl: "https://roboflow.com/careers", platform: 'ashby', platformIdentifier: "roboflow" },
{ name: "Cohere", slug: 'cohere', careerUrl: "https://cohere.com/careers", platform: 'ashby', platformIdentifier: "cohere" },
{ name: "ElevenLabs", slug: 'elevenlabs', careerUrl: "https://elevenlabs.io/careers", platform: 'ashby', platformIdentifier: "elevenlabs" },
{ name: "Character AI", slug: 'character-ai', careerUrl: "https://character.ai/careers", platform: 'ashby', platformIdentifier: "character" },
{ name: "1Password", slug: '1password', careerUrl: "https://1password.com/careers", platform: 'ashby', platformIdentifier: "1password" },
// Chronosphere: acquired by Palo Alto Networks; chronosphere.io/careers now redirects to
// jobs.paloaltonetworks.com, whose board the Palo Alto Networks entry already carries.
{ name: "Material Security", slug: 'material-security', careerUrl: "https://material.security/careers", platform: 'ashby', platformIdentifier: "materialsecurity" },
{ name: "Sublime Security", slug: 'sublime-security', careerUrl: "https://sublimesecurity.com/careers", platform: 'ashby', platformIdentifier: "sublime-security" },
{ name: "Drata", slug: 'drata', careerUrl: "https://drata.com/careers", platform: 'ashby', platformIdentifier: "drata" },
{ name: "Vanta", slug: 'vanta', careerUrl: "https://www.vanta.com/careers", platform: 'ashby', platformIdentifier: "vanta" },
{ name: "Stytch", slug: 'stytch', careerUrl: "https://stytch.com/careers", platform: 'ashby', platformIdentifier: "stytch" },
{ name: "Clerk", slug: 'clerk', careerUrl: "https://clerk.com/careers", platform: 'ashby', platformIdentifier: "Clerk" },
{ name: "WorkOS", slug: 'workos', careerUrl: "https://workos.com/careers", platform: 'ashby', platformIdentifier: "workos" },
{ name: "Stash", slug: 'stash', careerUrl: "https://www.stash.com/careers", platform: 'ashby', platformIdentifier: "stash" },
{ name: "Zendesk", slug: 'zendesk', careerUrl: "https://jobs.zendesk.com", platform: 'workday', platformIdentifier: "zendesk|wd1|zendesk" },
{ name: "AIG", slug: 'aig', careerUrl: "https://www.aig.com/careers", platform: 'workday', platformIdentifier: "aig|wd1|aig" },
{ name: "T. Rowe Price", slug: 't-rowe-price', careerUrl: "https://www.troweprice.com/corporate/us/en/careers.html", platform: 'workday', platformIdentifier: "troweprice|wd5|TRowePrice" },
{ name: "State Street", slug: 'state-street', careerUrl: "https://careers.statestreet.com", platform: 'workday', platformIdentifier: "statestreet|wd1|Global" },
{ name: "LendingClub", slug: 'lendingclub', careerUrl: "https://www.lendingclub.com/company/careers", platform: 'workday', platformIdentifier: "happen|wd1|External" },
{ name: "Smartsheet", slug: 'smartsheet', careerUrl: "https://www.smartsheet.com/careers", platform: 'greenhouse', platformIdentifier: "smartsheet" },
{ name: "Klaviyo", slug: 'klaviyo', careerUrl: "https://www.klaviyo.com/careers", platform: 'greenhouse', platformIdentifier: "klaviyo" },
{ name: "Intercom", slug: 'intercom', careerUrl: "https://www.intercom.com/careers", platform: 'greenhouse', platformIdentifier: "intercom" },
{ name: "Toast", slug: 'toast', careerUrl: "https://careers.toasttab.com", platform: 'greenhouse', platformIdentifier: "toast" },
{ name: "Calendly", slug: 'calendly', careerUrl: "https://calendly.com/jobs", platform: 'greenhouse', platformIdentifier: "calendly" },
{ name: "Tanium", slug: 'tanium', careerUrl: "https://www.tanium.com/careers", platform: 'greenhouse', platformIdentifier: "tanium" },
{ name: "LaunchDarkly", slug: 'launchdarkly', careerUrl: "https://launchdarkly.com/careers", platform: 'greenhouse', platformIdentifier: "launchdarkly" },
{ name: "Backblaze", slug: 'backblaze', careerUrl: "https://www.backblaze.com/company/jobs", platform: 'greenhouse', platformIdentifier: "backblaze" },
{ name: "Rubrik", slug: 'rubrik', careerUrl: "https://www.rubrik.com/company/careers", platform: 'greenhouse', platformIdentifier: "rubrik" },
{ name: "Commvault", slug: 'commvault', careerUrl: "https://www.commvault.com/careers", platform: 'greenhouse', platformIdentifier: "commvault" },
{ name: "Lincoln Financial", slug: 'lincoln-financial', careerUrl: "https://www.lfg.com/public/aboutus/careers", platform: 'greenhouse', platformIdentifier: "lincoln" },
{ name: "Adyen", slug: 'adyen', careerUrl: "https://careers.adyen.com", platform: 'greenhouse', platformIdentifier: "adyen" },
{ name: "Hudson River Trading", slug: 'hudson-river-trading', careerUrl: "https://www.hudsonrivertrading.com/careers", platform: 'greenhouse', platformIdentifier: "hrttalentcommunity" },
{ name: "IMC Trading", slug: 'imc-trading', careerUrl: "https://www.imc.com/us/careers", platform: 'greenhouse', platformIdentifier: "imc" },
{ name: "Optiver", slug: 'optiver', careerUrl: "https://optiver.com/careers", platform: 'greenhouse', platformIdentifier: 'optiverus' },
{ name: "AQR Capital Management", slug: 'aqr-capital-management', careerUrl: "https://www.aqr.com/About-Us/Careers", platform: 'greenhouse', platformIdentifier: "aqr" },
{ name: "Point72", slug: 'point72', careerUrl: "https://careers.point72.com", platform: 'greenhouse', platformIdentifier: "point72" },
{ name: "Freshworks", slug: 'freshworks', careerUrl: "https://www.freshworks.com/company/careers", platform: 'smartrecruiters', platformIdentifier: 'freshworks' },
{ name: "Sysdig", slug: 'sysdig', careerUrl: "https://sysdig.com/careers", platform: 'lever', platformIdentifier: "sysdig" },
{ name: "ClickUp", slug: 'clickup', careerUrl: "https://clickup.com/careers", platform: 'ashby', platformIdentifier: "clickup" },
{ name: "Loom", slug: 'loom', careerUrl: "https://www.loom.com/careers", platform: 'ashby', platformIdentifier: "loom" },
{ name: "Zapier", slug: 'zapier', careerUrl: "https://zapier.com/jobs", platform: 'ashby', platformIdentifier: "zapier" },
{ name: "Illumio", slug: 'illumio', careerUrl: "https://www.illumio.com/company/careers", platform: 'ashby', platformIdentifier: "illumio" },
{ name: "Replit", slug: 'replit', careerUrl: "https://replit.com/careers", platform: 'ashby', platformIdentifier: "replit" },
{ name: "Render", slug: 'render', careerUrl: "https://render.com/jobs", platform: 'ashby', platformIdentifier: "render" },
{ name: "Railway", slug: 'railway', careerUrl: "https://railway.com/careers", platform: 'ashby', platformIdentifier: "railway" },
{ name: "ServiceTitan", slug: 'servicetitan', careerUrl: "https://www.servicetitan.com/careers", platform: 'workday', platformIdentifier: "servicetitan|wd1|ServiceTitan" },
{ name: "CrowdStrike", slug: 'crowdstrike', careerUrl: "https://www.crowdstrike.com/careers", platform: 'workday', platformIdentifier: "crowdstrike|wd5|crowdstrikecareers" },
{ name: "Forcepoint", slug: 'forcepoint', careerUrl: "https://www.forcepoint.com/company/careers", platform: 'workday', platformIdentifier: "forcepoint|wd1|external-careers" },
{ name: "Proofpoint", slug: 'proofpoint', careerUrl: "https://www.proofpoint.com/us/company/careers", platform: 'workday', platformIdentifier: "proofpoint|wd5|proofpointcareers" },
{ name: "KeyBank", slug: 'keybank', careerUrl: "https://careers.key.com", platform: 'workday', platformIdentifier: "keybank|wd5|External_Career_Site" },
{ name: "Invesco", slug: 'invesco', careerUrl: "https://careers.invesco.com", platform: 'workday', platformIdentifier: "invesco|wd1|IVZ" },
{ name: "The Hartford", slug: 'the-hartford', careerUrl: "https://www.thehartford.com/careers", platform: 'workday', platformIdentifier: "thehartford|wd5|Careers_External" },
{ name: "USAA", slug: 'usaa', careerUrl: "https://www.usaajobs.com", platform: 'workday', platformIdentifier: "usaa|wd1|USAAJOBSWD" },
{ name: "Allstate", slug: 'allstate', careerUrl: "https://www.allstate.jobs", platform: 'workday', platformIdentifier: "allstate|wd5|allstate_careers" },
{ name: "Mastercard", slug: 'mastercard', careerUrl: "https://careers.mastercard.com", platform: 'workday', platformIdentifier: "mastercard|wd1|CorporateCareers" },
{ name: "Broadridge", slug: 'broadridge', careerUrl: "https://www.broadridge.com/careers", platform: 'workday', platformIdentifier: "broadridge|wd5|Careers" },
{ name: "BlackRock", slug: 'blackrock', careerUrl: "https://careers.blackrock.com", platform: 'workday', platformIdentifier: "blackrock|wd1|BlackRock_Professional" },
{ name: "PayPal", slug: 'paypal', careerUrl: "https://careers.pypl.com", platform: 'workday', platformIdentifier: "paypal|wd1|jobs" },
{ name: "Wells Fargo", slug: 'wells-fargo', careerUrl: "https://www.wellsfargojobs.com", platform: 'workday', platformIdentifier: "wf|wd1|WellsFargoJobs" },
// Cybereason: merged into LevelBlue (2025); cybereason.com redirects to levelblue.com and the
// Greenhouse board 404s. LevelBlue's careers page links no public ATS (Greenhouse/Ashby/Lever 404,
// levelblue.wdN 422), so there is nothing to re-point to yet.
{ name: "ExtraHop", slug: 'extrahop', careerUrl: "https://www.extrahop.com/company/careers", platform: 'greenhouse', platformIdentifier: "extrahopnetworks" },
{ name: "Netskope", slug: 'netskope', careerUrl: "https://www.netskope.com/company/careers", platform: 'greenhouse', platformIdentifier: "netskope" },
{ name: "Onapsis", slug: 'onapsis', careerUrl: "https://onapsis.com/careers", platform: 'greenhouse', platformIdentifier: "onapsis" },
{ name: "BigID", slug: 'bigid', careerUrl: "https://bigid.com/careers", platform: 'greenhouse', platformIdentifier: "bigid" },
{ name: "Universal Health Services", slug: 'universal-health-services', careerUrl: "https://uhscareers.com", platform: 'greenhouse', platformIdentifier: "universal" },
{ name: "ICON plc", slug: 'icon-plc', careerUrl: "https://careers.iconplc.com", platform: 'greenhouse', platformIdentifier: "icon" },
{ name: "Charles River Laboratories", slug: 'charles-river-laboratories', careerUrl: "https://jobs.criver.com", platform: 'greenhouse', platformIdentifier: "charles" },
{ name: "Anaplan", slug: 'anaplan', careerUrl: "https://www.anaplan.com/company/careers", platform: 'greenhouse', platformIdentifier: "anaplan" },
{ name: "Sigma Computing", slug: 'sigma-computing', careerUrl: "https://www.sigmacomputing.com/careers", platform: 'greenhouse', platformIdentifier: "sigmacomputing" },
// xAI: Greenhouse board 'xai' is gone (404, 2026-12-06); x.ai/careers redirects to spacexsi.com/careers,
// whose jobs are on the Greenhouse board 'spacex', which the SpaceX entry already covers.
// Comet: Greenhouse board 'comet' 404 (2026-12-06). Its careers page takes applications by email;
// the Ashby board 'comet' exists but holds 0 jobs. Re-discover before re-adding.
{ name: "RunPod", slug: 'runpod', careerUrl: "https://www.runpod.io/careers", platform: 'ashby', platformIdentifier: "runpod" },
{ name: "CoreWeave", slug: 'coreweave', careerUrl: "https://www.coreweave.com/careers", platform: 'greenhouse', platformIdentifier: "coreweave" },
{ name: "Tenstorrent", slug: 'tenstorrent', careerUrl: "https://tenstorrent.com/careers", platform: 'greenhouse', platformIdentifier: "tenstorrent" },
{ name: "Stitch Fix", slug: 'stitch-fix', careerUrl: "https://www.stitchfix.com/careers", platform: 'greenhouse', platformIdentifier: "stitchfix" },
{ name: "Faire", slug: 'faire', careerUrl: "https://www.faire.com/careers", platform: 'greenhouse', platformIdentifier: "faire" },
{ name: "Mercari", slug: 'mercari', careerUrl: "https://careers.mercari.com", platform: 'greenhouse', platformIdentifier: "mercari" },
{ name: "OfferUp", slug: 'offerup', careerUrl: "https://about.offerup.com/careers", platform: 'greenhouse', platformIdentifier: "offerup" },
{ name: "Sony Interactive", slug: 'sony-interactive', careerUrl: "https://www.playstation.com/careers", platform: 'greenhouse', platformIdentifier: "naughtydog" },
{ name: "TaxBit", slug: 'taxbit', careerUrl: "https://www.taxbit.com/careers", platform: 'greenhouse', platformIdentifier: "taxbit" },
{ name: "Khan Academy", slug: 'khan-academy', careerUrl: "https://www.khanacademy.org/careers", platform: 'greenhouse', platformIdentifier: "khanacademy" },
{ name: "MasterClass", slug: 'masterclass', careerUrl: "https://www.masterclass.com/jobs", platform: 'greenhouse', platformIdentifier: "masterclass" },
{ name: "Outschool", slug: 'outschool', careerUrl: "https://outschool.com/careers", platform: 'ashby', platformIdentifier: "outschool" },
{ name: "HackerRank", slug: 'hackerrank', careerUrl: "https://www.hackerrank.com/careers", platform: 'greenhouse', platformIdentifier: "hackerrank" },
{ name: "ThoughtWorks", slug: 'thoughtworks', careerUrl: "https://www.thoughtworks.com/careers", platform: 'ashby', platformIdentifier: "thoughtworks" },
{ name: "Remote", slug: 'remote', careerUrl: "https://remote.com/careers", platform: 'greenhouse', platformIdentifier: "remote" },
{ name: "Astranis", slug: 'astranis', careerUrl: "https://www.astranis.com/careers", platform: 'greenhouse', platformIdentifier: "astranis" },
{ name: "Relativity Space", slug: 'relativity-space', careerUrl: "https://relativityspace.com/careers", platform: 'greenhouse', platformIdentifier: "relativity" },
{ name: "Vast Space", slug: 'vast-space', careerUrl: "https://www.vastspace.com/careers", platform: 'greenhouse', platformIdentifier: "vast" },
{ name: "Anduril", slug: 'anduril', careerUrl: "https://www.anduril.com/careers", platform: 'greenhouse', platformIdentifier: "andurilindustries" },
{ name: "Cerebras", slug: 'cerebras', careerUrl: "https://cerebras.ai/careers", platform: 'ashby', platformIdentifier: "cerebras" },
{ name: "SambaNova", slug: 'sambanova', careerUrl: "https://sambanova.ai/careers", platform: 'greenhouse', platformIdentifier: "sambanovasystems" },
{ name: "MyCase", slug: 'mycase', careerUrl: "https://www.mycase.com/careers", platform: 'greenhouse', platformIdentifier: "mycase" },
{ name: "NetDocuments", slug: 'netdocuments', careerUrl: "https://www.netdocuments.com/careers", platform: 'greenhouse', platformIdentifier: "netdocuments" },
{ name: "Lucid Motors", slug: 'lucid-motors', careerUrl: "https://www.lucidmotors.com/careers", platform: 'greenhouse', platformIdentifier: "lucidmotors" },
{ name: "Oura", slug: 'oura', careerUrl: "https://ouraring.com/careers", platform: 'greenhouse', platformIdentifier: "oura" },
{ name: "Headspace", slug: 'headspace', careerUrl: "https://www.headspace.com/careers", platform: 'greenhouse', platformIdentifier: "hs" },
{ name: "Calm", slug: 'calm', careerUrl: "https://www.calm.com/careers", platform: 'greenhouse', platformIdentifier: "calm" },
{ name: "Metabase", slug: 'metabase', careerUrl: "https://www.metabase.com/jobs", platform: 'lever', platformIdentifier: "metabase" },
{ name: "Mistral AI", slug: 'mistral-ai', careerUrl: "https://mistral.ai/careers", platform: 'ashby', platformIdentifier: "mistral.ai" },
{ name: "Extreme Networks", slug: 'extreme-networks', careerUrl: "https://www.extremenetworks.com/about-extreme-networks/careers", platform: 'lever', platformIdentifier: "extremenetworks" },
{ name: "Houzz", slug: 'houzz', careerUrl: "https://www.houzz.com/jobs", platform: 'lever', platformIdentifier: "houzz" },
{ name: "Shield AI", slug: 'shield-ai', careerUrl: "https://shield.ai/careers", platform: 'lever', platformIdentifier: "shieldai" },
{ name: "Whoop", slug: 'whoop', careerUrl: "https://www.whoop.com/careers", platform: 'ashby', platformIdentifier: 'whoop' },
{ name: "Ro", slug: 'ro', careerUrl: "https://ro.co/careers", platform: 'lever', platformIdentifier: "ro" },
{ name: "Menlo Security", slug: 'menlo-security', careerUrl: "https://www.menlosecurity.com/careers", platform: 'ashby', platformIdentifier: "menlosecurity" },
{ name: "Cube", slug: 'cube', careerUrl: "https://cube.dev/careers", platform: 'ashby', platformIdentifier: "cube" },
{ name: "Mosaic", slug: 'mosaic', careerUrl: "https://www.mosaicml.com/careers", platform: 'ashby', platformIdentifier: "mosaic" },
{ name: "Lambda", slug: 'lambda', careerUrl: "https://lambdalabs.com/about/careers", platform: 'ashby', platformIdentifier: "lambda" },
{ name: "Strava", slug: 'strava', careerUrl: "https://www.strava.com/careers", platform: 'ashby', platformIdentifier: "strava" },
{ name: "Frontier Communications", slug: 'frontier-communications', careerUrl: "https://careers.frontier.com", platform: 'ashby', platformIdentifier: "frontier" },
{ name: "Anrok", slug: 'anrok', careerUrl: "https://www.anrok.com/careers", platform: 'ashby', platformIdentifier: "anrok" },
{ name: "Deel", slug: 'deel', careerUrl: "https://www.deel.com/careers", platform: 'ashby', platformIdentifier: "deel" },
// Newfront removed — its Ashby board 404s under every org-name variant, and the careers
// page's Next.js payload contains no job array to fall back on.
{ name: "Skydio", slug: 'skydio', careerUrl: "https://www.skydio.com/careers", platform: 'ashby', platformIdentifier: "skydio" },
{ name: "Hadrian", slug: 'hadrian', careerUrl: "https://www.hadrian.co/careers", platform: 'ashby', platformIdentifier: "hadrian-automation" },
{ name: "Mural", slug: 'mural', careerUrl: "https://www.mural.co/careers", platform: 'ashby', platformIdentifier: "mural" },
{ name: "Eight Sleep", slug: 'eight-sleep', careerUrl: "https://www.eightsleep.com/careers", platform: 'ashby', platformIdentifier: "eightsleep" },
{ name: "Optiv", slug: 'optiv', careerUrl: "https://www.optiv.com/careers", platform: 'workday', platformIdentifier: "optiv|wd5|Optiv_Careers" },
{ name: "IQVIA", slug: 'iqvia', careerUrl: "https://jobs.iqvia.com", platform: 'workday', platformIdentifier: "iqvia|wd1|IQVIA" },
{ name: "Target", slug: 'target', careerUrl: "https://corporate.target.com/careers", platform: 'workday', platformIdentifier: "target|wd5|targetcareers" },
{ name: "Nordstrom", slug: 'nordstrom', careerUrl: "https://careers.nordstrom.com", platform: 'workday', platformIdentifier: "nordstrom|wd501|nordstrom_careers" },
{ name: "Nike", slug: 'nike', careerUrl: "https://jobs.nike.com", platform: 'workday', platformIdentifier: "nike|wd1|nke" },
{ name: "Comcast", slug: 'comcast', careerUrl: "https://jobs.comcast.com", platform: 'radancy', platformIdentifier: 'jobs.comcast.com' },
{ name: "Samsung", slug: 'samsung', careerUrl: "https://www.samsung.com/us/careers", platform: 'workday', platformIdentifier: "sec|wd3|Samsung_Careers" },
{ name: "Centene", slug: 'centene', careerUrl: "https://jobs.centene.com", platform: 'workday', platformIdentifier: "centene|wd5|centene_external" },
{ name: "Barclays", slug: 'barclays', careerUrl: "https://search.jobs.barclays", platform: 'workday', platformIdentifier: "barclays|wd3|External_Career_Site_Barclays" },
{ name: "Empower", slug: 'empower', careerUrl: "https://www.empower.com/careers", platform: 'workday', platformIdentifier: "empower|wd12|empower" },
{ name: "Pacific Life", slug: 'pacific-life', careerUrl: "https://www.pacificlife.com/careers", platform: 'workday', platformIdentifier: "pacificlife|wd1|PacificLifeCareers" },
{ name: "Guardian Life", slug: 'guardian-life', careerUrl: "https://www.guardianlife.com/careers", platform: 'workday', platformIdentifier: "guardianlife|wd5|Guardian-Life-Careers" },
{ name: "Axiom Space", slug: 'axiom-space', careerUrl: "https://axiomspace.com/careers", platform: 'workday', platformIdentifier: "axiomspace|wd5|External_Career_Site" },
{ name: "CVS Health", slug: 'cvs-health', careerUrl: "https://jobs.cvshealth.com", platform: 'workday', platformIdentifier: "cvshealth|wd1|CVS_Health_Careers" },
{ name: "Etsy", slug: 'etsy', careerUrl: "https://careers.etsy.com", platform: 'workday', platformIdentifier: "etsy|wd5|Etsy_Careers" },
{ name: "Walmart", slug: 'walmart', careerUrl: "https://careers.walmart.com", platform: 'smartrecruiters', platformIdentifier: 'walmartinc' },
{ name: "Humana", slug: 'humana', careerUrl: "https://careers.humana.com", platform: 'workday', platformIdentifier: "humana|wd5|Humana_External_Career_Site" },
{ name: "John Hancock", slug: 'john-hancock', careerUrl: "https://www.johnhancock.com/about-us/careers", platform: 'workday', platformIdentifier: "manulife|wd3|MFCJH_Jobs" },
{ name: "Oracle", slug: 'oracle', careerUrl: "https://careers.oracle.com", platform: 'oracle-orc', platformIdentifier: "eeho.fa.us2.oraclecloud.com|CX_45001" },
{ name: "State Farm", slug: 'state-farm', careerUrl: "https://jobs.statefarm.com/main/jobs", platform: 'icims-jra', platformIdentifier: "jobs.statefarm.com" },
// Liberty Mutual: the iCIMS portal is behind a "confirm you are human" check (scraper read 0 jobs);
// its job search is an Eightfold site (230 dated jobs, 2026-12-06).
{ name: "Liberty Mutual", slug: 'liberty-mutual', careerUrl: "https://jobs.libertymutualgroup.com", platform: 'eightfold', platformIdentifier: "searchjobs.libertymutualgroup.com|libertymutual.com" },
{ name: "Northwestern Mutual", slug: 'northwestern-mutual', careerUrl: "https://careers.northwesternmutual.com", platform: 'icims', platformIdentifier: "northwesternmutual" },
{ name: "AXA", slug: 'axa', careerUrl: "https://www.axa.com/en/careers", platform: 'icims-jra', platformIdentifier: 'careers.axa.com' },
{ name: "KnowBe4", slug: 'knowbe4', careerUrl: "https://www.knowbe4.com/careers", platform: 'greenhouse', platformIdentifier: "knowbe4" },
{ name: "Druva", slug: 'druva', careerUrl: "https://www.druva.com/about-us/careers", platform: 'greenhouse', platformIdentifier: "druva" },
{ name: "Dragos", slug: 'dragos', careerUrl: "https://www.dragos.com/careers", platform: 'greenhouse', platformIdentifier: "dragos" },
{ name: "Nozomi Networks", slug: 'nozomi-networks', careerUrl: "https://www.nozominetworks.com/careers", platform: 'greenhouse', platformIdentifier: "nozominetworks" },
{ name: "Bugcrowd", slug: 'bugcrowd', careerUrl: "https://www.bugcrowd.com/about/careers", platform: 'greenhouse', platformIdentifier: "bugcrowd" },
{ name: "Synack", slug: 'synack', careerUrl: "https://www.synack.com/careers", platform: 'greenhouse', platformIdentifier: "synacksrt" },
{ name: "Omada Health", slug: 'omada-health', careerUrl: "https://www.omadahealth.com/careers", platform: 'greenhouse', platformIdentifier: "omadahealth" },
{ name: "Descript", slug: 'descript', careerUrl: "https://www.descript.com/careers", platform: 'greenhouse', platformIdentifier: "descript" },
{ name: "Speechify", slug: 'speechify', careerUrl: "https://speechify.com/careers", platform: 'greenhouse', platformIdentifier: "speechify" },
{ name: "Brooklinen", slug: 'brooklinen', careerUrl: "https://brooklinen.com/pages/careers", platform: 'ashby', platformIdentifier: "brooklinen" },
{ name: "Recharge", slug: 'recharge', careerUrl: "https://rechargepayments.com/careers", platform: 'ashby', platformIdentifier: "recharge" },
{ name: "Bright Health", slug: 'bright-health', careerUrl: "https://www.brighthealthgroup.com/careers", platform: 'greenhouse', platformIdentifier: "neuehealth" },
{ name: "Forter", slug: 'forter', careerUrl: "https://www.forter.com/careers", platform: 'greenhouse', platformIdentifier: "forter" },
{ name: "Riskified", slug: 'riskified', careerUrl: "https://www.riskified.com/careers", platform: 'greenhouse', platformIdentifier: "riskified" },
{ name: "Sezzle", slug: 'sezzle', careerUrl: "https://sezzle.com/careers", platform: 'greenhouse', platformIdentifier: "sezzle" },
{ name: "EquityZen", slug: 'equityzen', careerUrl: "https://equityzen.com/careers", platform: 'greenhouse', platformIdentifier: "equityzen" },
{ name: "Roofstock", slug: 'roofstock', careerUrl: "https://www.roofstock.com/careers", platform: 'greenhouse', platformIdentifier: "roofstock" },
{ name: "Pacaso", slug: 'pacaso', careerUrl: "https://www.pacaso.com/careers", platform: 'greenhouse', platformIdentifier: "pacaso" },
{ name: "Crowdstreet", slug: 'crowdstreet', careerUrl: "https://www.crowdstreet.com/careers", platform: 'smartrecruiters', platformIdentifier: 'crowdstreet' },
{ name: "Knock", slug: 'knock', careerUrl: "https://knockcrm.com/careers", platform: 'greenhouse', platformIdentifier: "knock" },
{ name: "D2L", slug: 'd2l', careerUrl: "https://www.d2l.com/careers", platform: 'greenhouse', platformIdentifier: "d2l" },
{ name: "Newsela", slug: 'newsela', careerUrl: "https://newsela.com/careers", platform: 'greenhouse', platformIdentifier: "newsela" },
{ name: "Course Hero", slug: 'course-hero', careerUrl: "https://www.coursehero.com/jobs", platform: 'greenhouse', platformIdentifier: "coursehero" },
{ name: "GoStudent", slug: 'gostudent', careerUrl: "https://www.gostudent.org/en/careers", platform: 'greenhouse', platformIdentifier: "gostudent" },
{ name: "Lattice", slug: 'lattice', careerUrl: "https://lattice.com/careers", platform: 'greenhouse', platformIdentifier: "lattice" },
{ name: "Culture Amp", slug: 'culture-amp', careerUrl: "https://www.cultureamp.com/careers", platform: 'greenhouse', platformIdentifier: "cultureamp" },
{ name: "Built In", slug: 'built-in', careerUrl: "https://builtin.com/careers", platform: 'greenhouse', platformIdentifier: "builtin" },
// Glassdoor removed — the `glassdoor` Greenhouse board 404s and the careers page sits
// behind the same Cloudflare bot-wall that keeps glassdoor.com out of the board sources.
{ name: "Indeed", slug: 'indeed', careerUrl: "https://www.indeed.com/careers", platform: 'greenhouse', platformIdentifier: "indeed" },
{ name: "Branch", slug: 'branch', careerUrl: "https://www.ourbranch.com/careers", platform: 'greenhouse', platformIdentifier: "branch" },
{ name: "Ladder", slug: 'ladder', careerUrl: "https://www.ladderlife.com/careers", platform: 'greenhouse', platformIdentifier: "ladder33" },
{ name: "Haven Life", slug: 'haven-life', careerUrl: "https://havenlife.com/careers", platform: 'greenhouse', platformIdentifier: "haven" },
{ name: "Helsing", slug: 'helsing', careerUrl: "https://www.helsing.ai/careers", platform: 'greenhouse', platformIdentifier: "helsing" },
{ name: "Rebellion Defense", slug: 'rebellion-defense', careerUrl: "https://www.rebelliondefense.com/careers", platform: 'greenhouse', platformIdentifier: "rebelliondefense" },
{ name: "Epirus", slug: 'epirus', careerUrl: "https://www.epirusinc.com/careers", platform: 'greenhouse', platformIdentifier: "epirus" },
{ name: "PandaDoc", slug: 'pandadoc', careerUrl: "https://www.pandadoc.com/careers", platform: 'greenhouse', platformIdentifier: "pandadoc" },
{ name: "Jumio", slug: 'jumio', careerUrl: "https://www.jumio.com/careers", platform: 'greenhouse', platformIdentifier: "jumio" },
{ name: "ComplyAdvantage", slug: 'complyadvantage', careerUrl: "https://complyadvantage.com/careers", platform: 'greenhouse', platformIdentifier: "complyadvantage" },
{ name: "Wayve", slug: 'wayve', careerUrl: "https://wayve.ai/careers", platform: 'ashby', platformIdentifier: "wayve" },
{ name: "Kodiak", slug: 'kodiak', careerUrl: "https://kodiak.ai/careers", platform: 'greenhouse', platformIdentifier: "kodiak" },
{ name: "Bird", slug: 'bird', careerUrl: "https://www.bird.co/careers", platform: 'greenhouse', platformIdentifier: "bird" },
{ name: "Archer Aviation", slug: 'archer-aviation', careerUrl: "https://www.archer.com/careers", platform: 'greenhouse', platformIdentifier: "archer" },
{ name: "Uber Freight", slug: 'uber-freight', careerUrl: "https://www.uberfreight.com/careers", platform: 'greenhouse', platformIdentifier: "uberfreight" },
{ name: "ClassPass", slug: 'classpass', careerUrl: "https://classpass.com/careers", platform: 'ashby', platformIdentifier: "classpass" },
{ name: "Mindbody", slug: 'mindbody', careerUrl: "https://company.mindbodyonline.com/careers", platform: 'ashby', platformIdentifier: "mindbody" },
{ name: "Future Fitness", slug: 'future-fitness', careerUrl: "https://future.co/careers", platform: 'greenhouse', platformIdentifier: "future" },
{ name: "MyFitnessPal", slug: 'myfitnesspal', careerUrl: "https://www.myfitnesspal.com/careers", platform: 'greenhouse', platformIdentifier: "myfitnesspal" },
{ name: "GOAT", slug: 'goat', careerUrl: "https://www.goat.com/jobs", platform: 'greenhouse', platformIdentifier: "goatgroup" },
{ name: "ZipRecruiter", slug: 'ziprecruiter', careerUrl: "https://www.ziprecruiter.com/careers", platform: 'greenhouse', platformIdentifier: "ziprecruiter" },
{ name: "Sword Health", slug: 'sword-health', careerUrl: "https://swordhealth.com/careers", platform: 'greenhouse', platformIdentifier: 'swordhealth' },
{ name: "AllTrails", slug: 'alltrails', careerUrl: "https://www.alltrails.com/careers", platform: 'lever', platformIdentifier: "alltrails" },
{ name: "Animoca Brands", slug: 'animoca-brands', careerUrl: "https://www.animocabrands.com/careers", platform: 'lever', platformIdentifier: "animocabrands" },
{ name: "AngelList", slug: 'angellist', careerUrl: "https://angellist.com/jobs", platform: 'lever', platformIdentifier: "angellist" },
{ name: "Fundrise", slug: 'fundrise', careerUrl: "https://fundrise.com/careers", platform: 'lever', platformIdentifier: "fundrise" },
{ name: "Entrata", slug: 'entrata', careerUrl: "https://www.entrata.com/careers", platform: 'lever', platformIdentifier: "entrata" },
{ name: "15Five", slug: '15five', careerUrl: "https://www.15five.com/careers", platform: 'lever', platformIdentifier: "15five" },
{ name: "Docebo", slug: 'docebo', careerUrl: "https://www.docebo.com/about/careers", platform: 'ashby', platformIdentifier: 'docebo' },
{ name: "360Learning", slug: '360learning', careerUrl: "https://360learning.com/careers", platform: 'lever', platformIdentifier: "360learning" },
{ name: "Filevine", slug: 'filevine', careerUrl: "https://www.filevine.com/careers", platform: 'lever', platformIdentifier: "filevine" },
{ name: "Beta Technologies", slug: 'beta-technologies', careerUrl: "https://www.beta.team/careers", platform: 'greenhouse', platformIdentifier: "betatechnologiesinc" },
{ name: "HackerOne", slug: 'hackerone', careerUrl: "https://www.hackerone.com/careers", platform: 'ashby', platformIdentifier: "hackerone" },
{ name: "Color Health", slug: 'color-health', careerUrl: "https://www.color.com/careers", platform: 'ashby', platformIdentifier: "color-health" },
{ name: "Hinge Health", slug: 'hinge-health', careerUrl: "https://www.hingehealth.com/careers", platform: 'ashby', platformIdentifier: "hinge-health" },
{ name: "Front", slug: 'front', careerUrl: "https://front.com/careers", platform: 'ashby', platformIdentifier: "frontcareers" },
{ name: "Help Scout", slug: 'help-scout', careerUrl: "https://www.helpscout.com/careers", platform: 'ashby', platformIdentifier: "helpscout" },
{ name: "Lightdash", slug: 'lightdash', careerUrl: "https://www.lightdash.com/careers", platform: 'ashby', platformIdentifier: "lightdash" },
{ name: "Runway", slug: 'runway', careerUrl: "https://runwayml.com/careers", platform: 'ashby', platformIdentifier: "runway" },
{ name: "Writer", slug: 'writer', careerUrl: "https://writer.com/careers", platform: 'ashby', platformIdentifier: "writer" },
{ name: "Weaviate", slug: 'weaviate', careerUrl: "https://weaviate.io/company/careers", platform: 'ashby', platformIdentifier: "weaviate" },
{ name: "LangChain", slug: 'langchain', careerUrl: "https://www.langchain.com/careers", platform: 'ashby', platformIdentifier: "langchain" },
{ name: "Gorgias", slug: 'gorgias', careerUrl: "https://www.gorgias.com/careers", platform: 'ashby', platformIdentifier: "gorgias" },
{ name: "Modern Treasury", slug: 'modern-treasury', careerUrl: "https://www.moderntreasury.com/careers", platform: 'ashby', platformIdentifier: "moderntreasury" },
{ name: "Bolt", slug: 'bolt', careerUrl: "https://www.bolt.com/careers", platform: 'ashby', platformIdentifier: "bolt" },
{ name: "Pleo", slug: 'pleo', careerUrl: "https://www.pleo.io/en/careers", platform: 'ashby', platformIdentifier: "pleo" },
{ name: "Zip", slug: 'zip', careerUrl: "https://zip.co/us/careers", platform: 'ashby', platformIdentifier: "zip" },
{ name: "Cadre", slug: 'cadre', careerUrl: "https://cadre.com/careers", platform: 'smartrecruiters', platformIdentifier: 'cadreinc' },
{ name: "Top Hat", slug: 'top-hat', careerUrl: "https://tophat.com/careers", platform: 'ashby', platformIdentifier: "top-hat" },
{ name: "Quantum Systems", slug: 'quantum-systems', careerUrl: "https://www.quantum-systems.com/careers", platform: 'ashby', platformIdentifier: "quantum" },
{ name: "Anima", slug: 'anima', careerUrl: "https://www.animaapp.com/careers", platform: 'ashby', platformIdentifier: "anima" },
{ name: "Juro", slug: 'juro', careerUrl: "https://juro.com/careers", platform: 'ashby', platformIdentifier: "juro" },
{ name: "Sift", slug: 'sift', careerUrl: "https://sift.com/careers", platform: 'ashby', platformIdentifier: "sift" },
{ name: "Sardine", slug: 'sardine', careerUrl: "https://www.sardine.ai/careers", platform: 'ashby', platformIdentifier: "sardine" },
{ name: "Persona", slug: 'persona', careerUrl: "https://withpersona.com/careers", platform: 'ashby', platformIdentifier: "persona" },
{ name: "Trulioo", slug: 'trulioo', careerUrl: "https://www.trulioo.com/careers", platform: 'ashby', platformIdentifier: "trulioo" },
{ name: "Socure", slug: 'socure', careerUrl: "https://www.socure.com/careers", platform: 'ashby', platformIdentifier: "socure" },
{ name: "Capsule", slug: 'capsule', careerUrl: "https://www.capsule.com/careers", platform: 'ashby', platformIdentifier: "capsule" },
{ name: "JFrog", slug: 'jfrog', careerUrl: "https://jfrog.com/careers", platform: 'greenhouse', platformIdentifier: "jfrog" },
{ name: "McAfee", slug: 'mcafee', careerUrl: "https://www.mcafee.com/careers", platform: 'workday', platformIdentifier: "mcafee|wd1|External" },
{ name: "Qorvo", slug: 'qorvo', careerUrl: "https://www.qorvo.com/careers", platform: 'successfactors', platformIdentifier: 'careers.qorvo.com' },
{ name: "Microchip Technology", slug: 'microchip', careerUrl: "https://www.microchip.com/careers", platform: 'smartrecruiters', platformIdentifier: 'microchip' },
{ name: "Texas Instruments", slug: 'ti', careerUrl: "https://www.ti.com/careers", platform: 'oracle-orc', platformIdentifier: 'edbz.fa.us2.oraclecloud.com|CX' },
{ name: "Supercell", slug: 'supercell', careerUrl: "https://supercell.com/careers", platform: 'ashby', platformIdentifier: "supercell" },
{ name: "Bandwidth", slug: 'bandwidth', careerUrl: "https://www.bandwidth.com/careers", platform: 'greenhouse', platformIdentifier: "bandwidth" },
{ name: "Equifax", slug: 'equifax', careerUrl: "https://careers.equifax.com", platform: 'workday', platformIdentifier: "equifax|wd5|External" },
{ name: "Experian", slug: 'experian', careerUrl: "https://www.experian.com/careers", platform: 'smartrecruiters', platformIdentifier: 'experian' },
{ name: "Hopper", slug: 'hopper', careerUrl: "https://www.hopper.com/careers", platform: 'ashby', platformIdentifier: "hopper" },
// Interactive Brokers removed — `ibkr` is not a Greenhouse board, and both plausible
// Workday tenants (ibkr, interactivebrokers) answer 422 even after the CSRF prefetch,
// meaning the tenant does not exist. Its careers site is bespoke PHP with no JSON feed.
{ name: "Maersk Line", slug: 'maersk', careerUrl: "https://careers.maersk.com", platform: 'workday', platformIdentifier: 'maersk|wd3|maersk_careers' },
{ name: "McKinsey", slug: 'mckinsey', careerUrl: "https://www.mckinsey.com/careers/search-jobs", platform: 'mckinsey' },
{ name: "Microsoft", slug: 'microsoft', careerUrl: "https://careers.microsoft.com", platform: 'eightfold', platformIdentifier: 'apply.careers.microsoft.com|microsoft.com' },
{ name: "Apple", slug: 'apple-careers', careerUrl: "https://jobs.apple.com/en-us/search", platform: 'apple' },
{ name: "Amazon", slug: 'amazon-careers', careerUrl: "https://www.amazon.jobs", platform: 'amazon' },
// Tesla removed 2026-09-26: www.tesla.com/careers is behind Akamai, which answers the
// headless browser with 403 Access Denied, so the 'tesla' scraper always returned 0 jobs.
// Bot-walled, like Glassdoor. Tesla postings still arrive via the LinkedIn / BuiltIn boards.
{ name: "Fortinet", slug: 'fortinet-careers', careerUrl: 'https://jobs.fortinet.com', platform: 'oracle-orc', platformIdentifier: 'edel.fa.us2.oraclecloud.com|CX_2001' },
// Acquired by Cisco; the splunk Workday tenant no longer exists. Splunk roles are on Cisco's
// board, already registered as `cisco` and again as the `splunk` phenom entry below.
{ name: "Canva", slug: 'canva-careers', careerUrl: "https://canva.com/careers", platform: 'smartrecruiters', platformIdentifier: 'canva' },
{ name: "eBay", slug: 'ebay-careers', careerUrl: "https://www.ebay.com/careers", platform: 'phenom', platformIdentifier: 'jobs.ebayinc.com' },
{ name: "Cboe Global Markets", slug: 'cboe-global-markets', careerUrl: "https://www.cboe.com/about/careers", platform: 'phenom', platformIdentifier: 'careers.cboe.com' },
{ name: "Diebold Nixdorf", slug: 'diebold-nixdorf', careerUrl: "https://www.dieboldnixdorf.com/en-us/careers", platform: 'oracle-orc', platformIdentifier: 'eeug.fa.us6.oraclecloud.com|CX' },
{ name: "Disney", slug: 'disney-careers', careerUrl: "https://www.disneycareers.com", platform: 'radancy', platformIdentifier: 'www.disneycareers.com' },
{ name: "HBO Max", slug: 'hbomax-careers', careerUrl: "https://careers.wbd.com", platform: 'workday', platformIdentifier: "warnerbros|wd5|global" },
{ name: "Medium", slug: 'medium-careers', careerUrl: "https://www.medium.com/careers", platform: 'greenhouse', platformIdentifier: "medium" },
{ name: "Substack", slug: 'substack-careers', careerUrl: "https://substack.com/careers", platform: 'ashby', platformIdentifier: "substack" },
{ name: "Kickstarter", slug: 'kickstarter-careers', careerUrl: "https://www.kickstarter.com/jobs", platform: 'greenhouse', platformIdentifier: "kickstarter" },
{ name: "Uber", slug: 'uber-careers', careerUrl: "https://www.uber.com/us/en/careers/", platform: 'smartrecruiters', platformIdentifier: 'Uber' },
{ name: "Thinkific", slug: 'thinkific-careers', careerUrl: "https://www.thinkific.com/careers", platform: 'ashby', platformIdentifier: 'thinkific' },
{ name: "Trend Micro", slug: 'trend-micro', careerUrl: "https://www.trendmicro.com/en_us/about/careers.html", platform: 'workday', platformIdentifier: "trendmicro|wd3|External" },
{ name: "Cleveland Clinic", slug: 'cleveland-clinic', careerUrl: "https://jobs.clevelandclinic.org", platform: 'workday', platformIdentifier: "ccf|wd1|ClevelandClinicCareers" },
{ name: "AdventHealth", slug: 'adventhealth', careerUrl: "https://jobs.adventhealth.com", platform: 'workday', platformIdentifier: "adventhealth|wd12|AH_External_Career_Site" },
{ name: "Intermountain Healthcare", slug: 'intermountain-healthcare', careerUrl: "https://intermountainhealthcare.org/careers", platform: 'workday', platformIdentifier: "imh|wd108|IntermountainCareers" },
{ name: "23andMe", slug: '23andme', careerUrl: "https://www.23andme.org/careers/", platform: 'rippling', platformIdentifier: "23andme" },
// Gainsight removed — its Workday tenant answers 403 to every request, browser UA and
// CSRF prefetch included, and gainsight.com/careers serves a Cloudflare challenge.
{ name: "Lloyds", slug: 'lloyds', careerUrl: "https://www.lloydsbankinggroup.com/careers", platform: 'workday', platformIdentifier: "lbg|wd3|lbg_Careers" },
{ name: "AeroVironment", slug: 'aerovironment', careerUrl: "https://www.avinc.com/careers", platform: 'workday', platformIdentifier: "avav|wd1|AVAV" },
{ name: "Vertex", slug: 'vertex', careerUrl: "https://www.vertexinc.com/careers", platform: 'workday', platformIdentifier: "vertexinc|wd1|VertexInc" },
{ name: "Citrix", slug: 'citrix', careerUrl: "https://www.citrix.com/careers", platform: 'workday', platformIdentifier: 'tibco|wd5|Cloud_Software_Group' },
{ name: "Scaler Academy", slug: 'scaler', careerUrl: "https://www.scaler.com/careers", platform: 'ashby', platformIdentifier: "scaler" },
{ name: "LogicMonitor", slug: 'logicmonitor', careerUrl: "https://www.logicmonitor.com/careers", platform: 'greenhouse', platformIdentifier: "logicmonitor" },
{ name: "Box", slug: 'box', careerUrl: "https://www.box.com/careers", platform: 'greenhouse', platformIdentifier: 'boxinc' },
{ name: "ProtonDrive", slug: 'protondrive', careerUrl: "https://proton.me/careers", platform: 'greenhouse', platformIdentifier: "proton" },
{ name: "Arista Networks", slug: 'arista', careerUrl: "https://www.arista.com/careers", platform: 'smartrecruiters', platformIdentifier: 'AristaNetworks' },
{ name: "AMD", slug: 'amd', careerUrl: "https://www.amd.com/careers", platform: 'icims-jra', platformIdentifier: 'careers.amd.com' },
{ name: "Qualcomm", slug: 'qualcomm', careerUrl: 'https://careers.qualcomm.com/careers', platform: 'eightfold', platformIdentifier: 'careers.qualcomm.com|qualcomm.com' },
{ name: "Kingston", slug: 'kingston', careerUrl: "https://www.kingston.com/careers", platform: 'greenhouse', platformIdentifier: "kingston" },
{ name: 'Twitch', slug: 'twitch', careerUrl: 'https://www.twitch.tv/careers', platform: 'greenhouse', platformIdentifier: 'twitch' },
{ name: 'Datadog', slug: 'datadog', careerUrl: 'https://www.datadoghq.com/careers', platform: 'greenhouse', platformIdentifier: 'datadog' },
{ name: 'Lyft', slug: 'lyft', careerUrl: 'https://www.lyft.com/careers', platform: 'greenhouse', platformIdentifier: 'lyft' },
{ name: 'Shein', slug: 'shein', careerUrl: 'https://careers.shein.com/', platform: 'oracle-orc', platformIdentifier: 'fa-exjq-saasfaprod1.fa.ocs.oraclecloud.com|CX_1' },
{ name: 'Coursera', slug: 'coursera', careerUrl: 'https://www.coursera.org/careers', platform: 'greenhouse', platformIdentifier: 'coursera' },
{ name: 'Rocket Lawyer', slug: 'rocket-lawyer', careerUrl: 'https://www.rocketlawyer.com/careers', platform: 'greenhouse', platformIdentifier: 'rocketlawyer' },
{ name: 'Airtable', slug: 'airtable', careerUrl: 'https://airtable.com/careers', platform: 'greenhouse', platformIdentifier: 'airtable' },
{ name: 'Webflow', slug: 'webflow', careerUrl: 'https://webflow.com/careers', platform: 'greenhouse', platformIdentifier: 'webflow' },
{ name: 'Typeform', slug: 'typeform', careerUrl: 'https://careers.typeform.com', platform: 'greenhouse', platformIdentifier: 'typeform' },
{ name: 'Nextdoor', slug: 'nextdoor', careerUrl: 'https://www.nextdoor.com/careers', platform: 'greenhouse', platformIdentifier: 'nextdoor' },
{ name: 'Krafton', slug: 'krafton', careerUrl: 'https://www.krafton.com/careers', platform: 'greenhouse', platformIdentifier: 'krafton' },
{ name: 'Scopely', slug: 'scopely', careerUrl: 'https://www.scopely.com/careers', platform: 'greenhouse', platformIdentifier: 'scopely' },
{ name: 'One Medical', slug: 'one-medical', careerUrl: 'https://www.onemedical.com/careers', platform: 'greenhouse', platformIdentifier: 'onemedical' },
{ name: 'Parsley Health', slug: 'parsley-health', careerUrl: 'https://www.parsleyhealth.com/careers', platform: 'greenhouse', platformIdentifier: 'parsleyhealth' },
{ name: 'N26', slug: 'n26', careerUrl: 'https://n26.com/careers', platform: 'greenhouse', platformIdentifier: 'n26' },
{ name: 'Code.org', slug: 'code-org', careerUrl: 'https://code.org/careers', platform: 'greenhouse', platformIdentifier: 'codeorg' },
{ name: 'Insurify', slug: 'insurify', careerUrl: 'https://www.insurify.com/careers', platform: 'greenhouse', platformIdentifier: 'insurify' },
{ name: 'Reinsurance Group of America', slug: 'rga', careerUrl: 'https://www.rgare.com/careers', platform: 'greenhouse', platformIdentifier: 'rga' },
{ name: 'Varda Space', slug: 'varda-space', careerUrl: 'https://www.vardaspace.com/careers', platform: 'greenhouse', platformIdentifier: 'vardaspace' },
{ name: 'Squarespace', slug: 'squarespace', careerUrl: 'https://www.squarespace.com/careers', platform: 'greenhouse', platformIdentifier: 'squarespace' },
{ name: 'Unbounce', slug: 'unbounce', careerUrl: 'https://unbounce.com/careers', platform: 'greenhouse', platformIdentifier: 'unbounce' },
{ name: 'DISCO', slug: 'disco', careerUrl: 'https://www.disco.com/careers', platform: 'greenhouse', platformIdentifier: 'disco' },
{ name: 'Zwift', slug: 'zwift', careerUrl: 'https://www.zwift.com/careers', platform: 'greenhouse', platformIdentifier: 'zwift' },
  { name: 'Disney', slug: 'disney', careerUrl: 'https://www.disneycareeers.com', platform: 'greenhouse', platformIdentifier: 'disney' },
  { name: 'Crash Plan', slug: 'crash-plan', careerUrl: 'https://www.crashplan.com/careers', platform: 'greenhouse', platformIdentifier: 'crashplan' },
  { name: 'Constant Contact', slug: 'constant-contact', careerUrl: 'https://www.constantcontact.com/careers', platform: 'greenhouse', platformIdentifier: 'constantcontact' },
  { name: 'Elastic', slug: 'elastic', careerUrl: 'https://www.elastic.co/careers', platform: 'greenhouse', platformIdentifier: 'elastic' },
  { name: 'Apache Superset', slug: 'apache-superset', careerUrl: 'https://superset.apache.org/careers', platform: 'greenhouse', platformIdentifier: 'superset' },
  { name: 'OKX', slug: 'okx', careerUrl: 'https://www.okx.com/careers', platform: 'greenhouse', platformIdentifier: 'okx' },
  { name: 'Fieldwire', slug: 'fieldwire', careerUrl: 'https://www.fieldwire.com/careers', platform: 'greenhouse', platformIdentifier: 'fieldwire' },
  { name: 'Skillsoft', slug: 'skillsoft', careerUrl: 'https://www.skillsoft.com/careers', platform: 'greenhouse', platformIdentifier: 'skillsoft' },
  { name: 'Udacity', slug: 'udacity', careerUrl: 'https://www.udacity.com/careers', platform: 'greenhouse', platformIdentifier: 'udacity' },
  { name: 'Mighty Networks', slug: 'mighty-networks', careerUrl: 'https://www.mightynetworks.com/careers', platform: 'greenhouse', platformIdentifier: 'mightynetworks' },
  { name: 'Circle', slug: 'circle', careerUrl: 'https://www.circle.so/careers', platform: 'ashby', platformIdentifier: 'circle' },
  { name: 'Workato', slug: 'workato', careerUrl: 'https://www.workato.com/careers', platform: 'greenhouse', platformIdentifier: 'workato' },
  { name: 'Brandwatch', slug: 'brandwatch', careerUrl: 'https://www.brandwatch.com/careers', platform: 'greenhouse', platformIdentifier: 'brandwatch' },
  { name: 'Via', slug: 'via', careerUrl: 'https://www.viaride.com/careers', platform: 'greenhouse', platformIdentifier: 'via' },

  // ── Newly Added Companies ────────────────────────────
  // aws slug removed — Amazon's Workday doesn't use amazon|wd1|aws; amazon.jobs is custom-platform only
  // azure slug removed — Microsoft Azure is not a separate Workday tenant; use microsoft slug instead

  // ── Major Tech Companies ──────────────────────────────
  { name: 'LinkedIn', slug: 'linkedin', careerUrl: 'https://careers.linkedin.com', platform: 'greenhouse', platformIdentifier: 'linkedin' },
  { name: 'Cisco', slug: 'cisco', careerUrl: 'https://jobs.cisco.com', platform: 'workday', platformIdentifier: 'cisco|wd5|Cisco_Careers' },
  { name: 'ServiceNow', slug: 'servicenow', careerUrl: 'https://careers.servicenow.com', platform: 'smartrecruiters', platformIdentifier: 'servicenow' },
  { name: 'Palo Alto Networks', slug: 'palo-alto-networks', careerUrl: 'https://jobs.paloaltonetworks.com', platform: 'workday', platformIdentifier: 'paloaltonetworks|wd5|panwexternalcareers' },
  { name: 'Intuit', slug: 'intuit', careerUrl: 'https://jobs.intuit.com', platform: 'radancy', platformIdentifier: 'jobs.intuit.com' },
  // Acquired by Broadcom; VMware roles now sit on broadcom|wd1|External_Career, which the
  // Broadcom entry already covers. Pointing this here would duplicate that board.
  // NOTE: this points at Cisco's whole Phenom portal (1200+ jobs), so every Cisco posting is
  // returned labelled "Splunk", and `cisco` already covers that employer via Workday. Kept as
  // found, but it is a mislabel worth resolving — it is not a Splunk-specific board.
  { name: 'Snowflake', slug: 'snowflake', careerUrl: 'https://careers.snowflake.com', platform: 'ashby', platformIdentifier: 'snowflake' },
  { name: 'Snap', slug: 'snap', careerUrl: 'https://careers.snap.com', platform: 'workday', platformIdentifier: 'snapchat|wd1|snap' },
  { name: 'Brex', slug: 'brex', careerUrl: 'https://www.brex.com/careers', platform: 'greenhouse', platformIdentifier: 'brex' },
  { name: 'Plaid', slug: 'plaid', careerUrl: 'https://plaid.com/careers', platform: 'ashby', platformIdentifier: 'plaid' },

  // ── IT Services & Consulting ──────────────────────────
  { name: 'Accenture', slug: 'accenture', careerUrl: 'https://www.accenture.com/us-en/careers', platform: 'workday', platformIdentifier: 'accenture|wd103|AccentureCareers' },
  { name: 'Deloitte', slug: 'deloitte', careerUrl: 'https://www.deloitte.com/global/en/careers/job-search.html?icid=top_job-search', platform: 'workday', platformIdentifier: 'deloitteie|wd3|Experienced_Professionals' },
  { name: 'Capgemini', slug: 'capgemini', careerUrl: 'https://www.capgemini.com/us-en/careers', platform: 'smartrecruiters', platformIdentifier: 'Capgemini' },

  // ── Finance & Banking ─────────────────────────────────
  { name: 'Morgan Stanley', slug: 'morgan-stanley', careerUrl: 'https://www.morganstanley.com/careers', platform: 'workday', platformIdentifier: 'ms|wd5|External' },
  { name: 'Fidelity', slug: 'fidelity', careerUrl: 'https://jobs.fidelity.com', platform: 'workday', platformIdentifier: 'fmr|wd1|fidelityCareers' },
  { name: 'American Express', slug: 'amex', careerUrl: 'https://careers.americanexpress.com', platform: 'oracle-orc', platformIdentifier: 'egug.fa.us2.oraclecloud.com|CX_1' },

  // ── Healthcare & Insurance ────────────────────────────
  { name: 'UnitedHealth Group', slug: 'unitedhealth', careerUrl: 'https://careers.unitedhealthgroup.com', platform: 'radancy', platformIdentifier: 'careers.unitedhealthgroup.com' },

  // ── Aerospace & Defense ───────────────────────────────
  { name: 'Raytheon Technologies', slug: 'raytheon', careerUrl: 'https://jobs.rtx.com', platform: 'workday', platformIdentifier: 'globalhr|wd5|REC_RTX_Ext_Gateway' },
  { name: 'Lockheed Martin', slug: 'lockheed-martin', careerUrl: 'https://lockheedmartin.eightfold.ai/careers', platform: 'eightfold', platformIdentifier: 'lockheedmartin.eightfold.ai|lockheedmartin.com' },
  { name: 'Northrop Grumman', slug: 'northrop-grumman', careerUrl: 'https://www.northropgrumman.com/careers', platform: 'workday', platformIdentifier: 'ngc|wd1|Northrop_Grumman_External_Site' },
  { name: 'L3Harris', slug: 'l3harris', careerUrl: 'https://careers.l3harris.com', platform: 'successfactors', platformIdentifier: 'jobs.l3harris.com' },

  // ── Big Tech & Cloud (additional) ────────────────────
  { name: 'Spotify', slug: 'spotify', careerUrl: 'https://www.lifeatspotify.com/jobs', platform: 'lever', platformIdentifier: 'spotify' },
  { name: 'Zoom', slug: 'zoom', careerUrl: 'https://explore.zoom.us/en/careers', platform: 'workday', platformIdentifier: 'zoom|wd5|Zoom' },

  // ── Cloud & SaaS (additional) ────────────────────────
  { name: 'Notion', slug: 'notion', careerUrl: 'https://www.notion.so/careers', platform: 'ashby', platformIdentifier: 'notion' },
  { name: 'DocuSign', slug: 'docusign', careerUrl: 'https://careers.docusign.com', platform: 'icims-jra', platformIdentifier: 'careers.docusign.com' },
  { name: 'Miro', slug: 'miro', careerUrl: 'https://miro.com/careers', platform: 'ashby', platformIdentifier: 'miro' },

  // ── Cybersecurity (additional) ────────────────────────
  { name: 'SentinelOne', slug: 'sentinelone', careerUrl: 'https://www.sentinelone.com/jobs', platform: 'greenhouse', platformIdentifier: 'sentinellabs' },
  // Acquired by Palo Alto Networks; roles moved to paloaltonetworks|wd5|panwexternalcareers,
  // which the Palo Alto Networks entry already carries verbatim.
    // Sophos acquired Secureworks (2025); careers.secureworks.com no longer resolves and the
  // postings moved to Sophos's Lever board. Renamed so the jobs are not mislabelled.
  { name: 'Sophos (formerly Secureworks)', slug: 'secureworks', careerUrl: 'https://jobs.lever.co/sophos', platform: 'lever', platformIdentifier: 'sophos' },

  // ── Hardware & Semiconductors (additional) ────────────
  { name: 'Garmin', slug: 'garmin', careerUrl: 'https://careers.garmin.com', platform: 'icims-jra', platformIdentifier: 'careers.garmin.com' },
  { name: 'Western Digital', slug: 'western-digital', careerUrl: 'https://jobs.westerndigital.com', platform: 'smartrecruiters', platformIdentifier: 'WesternDigital' },

  // ── Analytics & BI (additional) ──────────────────────
  { name: 'TransUnion', slug: 'transunion', careerUrl: 'https://careers.transunion.com', platform: 'workday', platformIdentifier: 'transunion|wd5|TransUnion' },
  { name: "Moody's", slug: 'moodys', careerUrl: 'https://careers.moodys.com', platform: 'radancy', platformIdentifier: 'careers.moodys.com' },
  { name: 'FactSet', slug: 'factset', careerUrl: 'https://careers.factset.com', platform: 'workday', platformIdentifier: 'factset|wd108|FactSetCareers' },

  // ── Fintech & Payments (additional) ──────────────────
  { name: 'NerdWallet', slug: 'nerdwallet', careerUrl: 'https://www.nerdwallet.com/l/careers', platform: 'ashby', platformIdentifier: 'nerdwallet' },

  // ── Major Banks (additional) ──────────────────────────
  { name: 'PNC Bank', slug: 'pnc', careerUrl: 'https://careers.pnc.com', platform: 'workday', platformIdentifier: 'pnc|wd5|External' },
  { name: 'Truist', slug: 'truist', careerUrl: 'https://careers.truist.com', platform: 'workday', platformIdentifier: 'truist|wd1|Careers' },

  // ── Investment & Wealth Tech (additional) ─────────────
  { name: 'Vanguard', slug: 'vanguard', careerUrl: 'https://careers.vanguard.com', platform: 'workday', platformIdentifier: 'vanguard|wd5|vanguard_External' },
  { name: 'Prudential Financial', slug: 'prudential', careerUrl: 'https://jobs.prudential.com', platform: 'workday', platformIdentifier: 'pru|wd5|Careers' },

  // ── Real Estate Tech & Construction Tech ─────────────
  { name: 'Compass', slug: 'compass-re', careerUrl: 'https://www.compass.com/careers', platform: 'greenhouse', platformIdentifier: 'urbancompass' },
  { name: 'Procore', slug: 'procore', careerUrl: 'https://www.procore.com/careers', platform: 'workday', platformIdentifier: 'procore|wd12|Procore_External_Careers' },
  { name: 'Trimble', slug: 'trimble', careerUrl: 'https://careers.trimble.com', platform: 'workday', platformIdentifier: 'trimble|wd1|TrimbleCareers' },
  { name: 'Autodesk', slug: 'autodesk', careerUrl: 'https://www.autodesk.com/careers', platform: 'workday', platformIdentifier: 'autodesk|wd1|Ext' },

  // ── Health Insurance (additional) ─────────────────────

  // ── Media & Entertainment Tech (additional) ───────────

  // ── Biotech & Life Sciences (additional) ─────────────
  { name: 'Benchling', slug: 'benchling', careerUrl: 'https://www.benchling.com/careers', platform: 'ashby', platformIdentifier: 'benchling' },
  { name: 'Recursion Pharmaceuticals', slug: 'recursion', careerUrl: 'https://www.recursion.com/careers', platform: 'greenhouse', platformIdentifier: 'recursionpharmaceuticals' },

  // ── Energy Tech & Clean Tech ──────────────────────────
  { name: 'First Solar', slug: 'first-solar', careerUrl: 'https://www.firstsolar.com/en/Careers', platform: 'oracle-orc', platformIdentifier: 'fa-esbv-saasfaprod1.fa.ocs.oraclecloud.com|CX_1' },
  { name: 'Sunrun', slug: 'sunrun', careerUrl: 'https://www.sunrun.com/careers', platform: 'workday', platformIdentifier: 'sunrun|wd5|Sunrun_Careers' },
  { name: 'Bloom Energy', slug: 'bloom-energy', careerUrl: 'https://www.bloomenergy.com/about/careers', platform: 'workday', platformIdentifier: 'bloomenergy|wd1|BloomEnergyCareers' },

  // ── Industrial & Manufacturing Tech ───────────────────
  { name: 'Honeywell', slug: 'honeywell', careerUrl: 'https://careers.honeywell.com', platform: 'oracle-orc', platformIdentifier: 'ibqbjb.fa.ocs.oraclecloud.com|CX_1' },
  { name: 'Rockwell Automation', slug: 'rockwell-automation', careerUrl: 'https://www.rockwellautomation.com/en-us/company/careers.html', platform: 'workday', platformIdentifier: 'rockwellautomation|wd1|External_Rockwell_Automation' },
  { name: 'Emerson Electric', slug: 'emerson', careerUrl: 'https://www.emerson.com/en-us/careers', platform: 'oracle-orc', platformIdentifier: 'hdjq.fa.us2.oraclecloud.com|CX_1' },

  // ── GovTech & Public Sector (additional) ─────────────
  { name: 'CACI', slug: 'caci', careerUrl: 'https://careers.caci.com', platform: 'workday', platformIdentifier: 'caci|wd1|External' },
  // Really on iCIMS (careers-granicus.icims.com). Verified: returns 59 jobs and NO dates at all,
  // so every posting would be dropped by the strict window gate. Not worth re-pointing.

  // ── MarTech (additional) ──────────────────────────────
  { name: 'Attentive', slug: 'attentive', careerUrl: 'https://www.attentive.com/careers', platform: 'greenhouse', platformIdentifier: 'attentive' },
  { name: 'Yotpo', slug: 'yotpo', careerUrl: 'https://www.yotpo.com/company/careers', platform: 'greenhouse', platformIdentifier: 'yotpo' },
  { name: 'Sprinklr', slug: 'sprinklr', careerUrl: 'https://careers.sprinklr.com', platform: 'workday', platformIdentifier: 'sprinklr|wd1|Careers' },
  { name: 'Brevo', slug: 'brevo', careerUrl: 'https://www.brevo.com/en/careers', platform: 'lever', platformIdentifier: 'brevo' },

  // ── Telecom & Networking (additional) ────────────────
  { name: 'AT&T', slug: 'att', careerUrl: 'https://www.att.jobs', platform: 'workday', platformIdentifier: 'att|wd1|ATTGeneral' },
    { name: 'Verizon', slug: 'verizon', careerUrl: 'https://mycareer.verizon.com', platform: 'workday', platformIdentifier: 'verizon|wd12|verizon-careers' },

  // ── Contact Center & CX Tech (additional) ─────────────
  { name: 'Genesys', slug: 'genesys', careerUrl: 'https://www.genesys.com/en/company/careers', platform: 'workday', platformIdentifier: 'genesys|wd1|Genesys' },
  { name: 'Talkdesk', slug: 'talkdesk', careerUrl: 'https://www.talkdesk.com/careers', platform: 'greenhouse', platformIdentifier: 'talkdesk2' },

  // ── Accounting & Tax Tech (additional) ────────────────
  { name: 'Avalara', slug: 'avalara', careerUrl: 'https://careers.avalara.com', platform: 'icims-jra', platformIdentifier: 'careers.avalara.com' },

  // ── AgriTech ──────────────────────────────────────────
  { name: 'Indigo Agriculture', slug: 'indigo-agriculture', careerUrl: 'https://www.indigoag.com/careers', platform: 'greenhouse', platformIdentifier: 'indigo' },

  // ── Credit & Risk Analytics (additional) ─────────────
  // dnb.wd1 is the live tenant but its cxs endpoint answers 403 (errorCode S22) to any client —
  // deliberately blocked, so no identifier fixes this.

  // ── AI / ML ────────────────────────────────────────────
  { name: 'OpenAI', slug: 'openai', careerUrl: 'https://openai.com/careers', platform: 'ashby', platformIdentifier: 'openai' },
  { name: 'Cresta', slug: 'cresta', careerUrl: 'https://www.cresta.com/careers', platform: 'greenhouse', platformIdentifier: 'cresta' },

  // ── Semiconductors / Chip Design ────────────────────────
  { name: 'Synopsys', slug: 'synopsys', careerUrl: 'https://www.synopsys.com/careers.html', platform: 'smartrecruiters', platformIdentifier: 'Synopsys' },
  { name: 'Cadence Design Systems', slug: 'cadence', careerUrl: 'https://www.cadence.com/en_US/home/company/careers.html', platform: 'smartrecruiters', platformIdentifier: 'CadenceDesignSystems' },

  // ── Automotive / EV ──────────────────────────────────────
  { name: 'Rivian', slug: 'rivian', careerUrl: 'https://www.rivian.com/careers', platform: 'smartrecruiters', platformIdentifier: 'Rivian' },

  // ── Food Delivery / Logistics ───────────────────────────
  { name: 'DoorDash', slug: 'doordash', careerUrl: 'https://careers.doordash.com', platform: 'greenhouse', platformIdentifier: 'doordashusa' },
  { name: 'Samsara', slug: 'samsara', careerUrl: 'https://www.samsara.com/company/careers', platform: 'greenhouse', platformIdentifier: 'samsara' },

  // ── Gaming ───────────────────────────────────────────────

  // ── Crypto / Web3 ────────────────────────────────────────
  { name: 'Coinbase', slug: 'coinbase', careerUrl: 'https://www.coinbase.com/careers', platform: 'greenhouse', platformIdentifier: 'coinbase' },

  // ── E-commerce ───────────────────────────────────────────
  { name: 'Wayfair', slug: 'wayfair', careerUrl: 'https://www.aboutwayfair.com/careers', platform: 'smartrecruiters', platformIdentifier: 'Wayfair' },

  // ── Physical Security ────────────────────────────────────
  { name: 'Verkada', slug: 'verkada', careerUrl: 'https://www.verkada.com/careers', platform: 'greenhouse', platformIdentifier: 'verkada' },

  // ── Biotech ──────────────────────────────────────────────
  { name: 'Ginkgo Bioworks', slug: 'ginkgo-bioworks', careerUrl: 'https://www.ginkgobioworks.com/careers', platform: 'greenhouse', platformIdentifier: 'ginkgobioworks' },

  // ── Healthtech (additional) ─────────────────────────────
  { name: 'Komodo Health', slug: 'komodo-health', careerUrl: 'https://www.komodohealth.com/careers', platform: 'greenhouse', platformIdentifier: 'komodohealth' },

  // ── Climate Tech ─────────────────────────────────────────
  { name: 'Watershed', slug: 'watershed', careerUrl: 'https://watershed.com/careers', platform: 'ashby', platformIdentifier: 'watershed' },

  // ── User target list additions ────────────────────────
  { name: 'Wipro', slug: 'wipro', careerUrl: 'https://careers.wipro.com', platform: 'successfactors', platformIdentifier: 'careers.wipro.com' },
  { name: 'HCLTech', slug: 'hcltech', careerUrl: 'https://www.hcltech.com/careers', platform: 'successfactors', platformIdentifier: 'careers.hcltech.com' },
  { name: 'EY', slug: 'ey', careerUrl: 'https://careers.ey.com', platform: 'successfactors', platformIdentifier: 'careers.ey.com' },
  { name: 'PwC', slug: 'pwc', careerUrl: 'https://jobs-us.pwc.com/us/en/entry-level', platform: 'phenom', platformIdentifier: 'jobs-us.pwc.com' },
  { name: 'BCG', slug: 'bcg', careerUrl: 'https://www.bcg.com/careers', platform: 'phenom', platformIdentifier: 'careers.bcg.com' },
  { name: 'EPAM Systems', slug: 'epam', careerUrl: 'https://www.epam.com/careers', platform: 'smartrecruiters', platformIdentifier: 'EPAM' },
  { name: 'HashiCorp', slug: 'hashicorp', careerUrl: 'https://www.hashicorp.com/jobs', platform: 'smartrecruiters', platformIdentifier: 'HashiCorp' },
  { name: 'Broadcom', slug: 'broadcom', careerUrl: 'https://www.broadcom.com/company/careers', platform: 'workday', platformIdentifier: 'broadcom|wd1|External_Career' },
  { name: 'Hewlett Packard Enterprise', slug: 'hpe', careerUrl: 'https://careers.hpe.com', platform: 'phenom', platformIdentifier: 'careers.hpe.com' },
  { name: 'Expedia Group', slug: 'expedia', careerUrl: 'https://careers.expediagroup.com', platform: 'workday', platformIdentifier: 'expedia|wd108|search' },
  { name: 'Roku', slug: 'roku', careerUrl: 'https://www.roku.com/jobs', platform: 'greenhouse', platformIdentifier: 'roku' },
  { name: 'Motorola Solutions', slug: 'motorola-solutions', careerUrl: 'https://motorolasolutions.com/en_us/about/careers.html', platform: 'workday', platformIdentifier: 'motorolasolutions|wd5|Careers' },
  { name: 'IXL Learning', slug: 'ixl-learning', careerUrl: 'https://www.ixl.com/company/careers', platform: 'greenhouse', platformIdentifier: 'ixllearning' },
  { name: 'Applied Intuition', slug: 'applied-intuition', careerUrl: 'https://www.appliedintuition.com/careers', platform: 'ashby', platformIdentifier: 'applied' },
  { name: 'Axon', slug: 'axon', careerUrl: 'https://www.axon.com/careers', platform: 'greenhouse', platformIdentifier: 'axon' },

  // ── Discovered via discover-companies.mjs (June 2026) ────────────────────
  { name: 'Moderna', slug: 'moderna', careerUrl: 'https://www.modernatx.com/careers', platform: 'workday', platformIdentifier: 'modernatx|wd1|M_tx' },
  { name: 'BigCommerce', slug: 'bigcommerce', careerUrl: 'https://www.bigcommerce.com/careers', platform: 'workday', platformIdentifier: 'bigcommerce|wd12|Commerce' },
  { name: 'Orca Security', slug: 'orca-security', careerUrl: 'https://orca.security/company/careers', platform: 'greenhouse', platformIdentifier: 'orcasecurity' },
  { name: 'Quora', slug: 'quora', careerUrl: 'https://www.quora.com/careers', platform: 'ashby', platformIdentifier: 'quora' },
  { name: 'Home Depot', slug: 'home-depot', careerUrl: 'https://careers.homedepot.com', platform: 'workday', platformIdentifier: 'homedepot|wd5|CareerDepot' },
  { name: 'Johnson & Johnson', slug: 'johnson-johnson', careerUrl: 'https://jobs.jnj.com', platform: 'workday', platformIdentifier: 'jj|wd5|JJ' },
  { name: 'Merck', slug: 'merck', careerUrl: 'https://jobs.merck.com', platform: 'workday', platformIdentifier: 'msd|wd5|SearchJobs' },
  { name: 'Stryker', slug: 'stryker', careerUrl: 'https://careers.stryker.com', platform: 'workday', platformIdentifier: 'stryker|wd1|StrykerCareers' },
  { name: 'Amgen', slug: 'amgen', careerUrl: 'https://careers.amgen.com', platform: 'workday', platformIdentifier: 'amgen|wd1|Careers' },
  { name: 'Gilead Sciences', slug: 'gilead-sciences', careerUrl: 'https://www.gilead.com/careers', platform: 'workday', platformIdentifier: 'gilead|wd1|gileadcareers' },
  { name: 'Abbott', slug: 'abbott', careerUrl: 'https://www.jobs.abbott', platform: 'workday', platformIdentifier: 'abbott|wd5|abbottcareers' },

  // ── Discovered via discover-companies.mjs batch6 (June 2026) ──────────────
  { name: "Kohl's", slug: 'kohl-s', careerUrl: "https://careers.kohls.com", platform: 'workday', platformIdentifier: "kohls|wd504|kohlscareers" },
  { name: "Becton Dickinson", slug: 'becton-dickinson', careerUrl: "https://jobs.bd.com/en", platform: 'workday', platformIdentifier: "bdx|wd1|EXTERNAL_CAREER_SITE_USA" },
  { name: "Bristol Myers Squibb", slug: 'bristol-myers-squibb', careerUrl: "https://careers.bms.com", platform: 'workday', platformIdentifier: "bristolmyerssquibb|wd5|BMS" },
  { name: "Johnson Controls", slug: 'johnson-controls', careerUrl: "https://jobs.johnsoncontrols.com/", platform: 'workday', platformIdentifier: "jci|wd5|JCI" },
  { name: "Northern Trust", slug: 'northern-trust', careerUrl: "https://ntrs.wd1.myworkdayjobs.com/northerntrust", platform: 'workday', platformIdentifier: "ntrs|wd1|northerntrust" },
  { name: "Redis", slug: 'redis', careerUrl: "https://redis.io/company/careers/", platform: 'ashby', platformIdentifier: "redis" },
  { name: "Dataiku", slug: 'dataiku', careerUrl: "https://www.dataiku.com/company/careers", platform: 'greenhouse', platformIdentifier: "dataiku" },
  { name: "Starburst", slug: 'starburst', careerUrl: "https://www.starburst.io/careers/", platform: 'greenhouse', platformIdentifier: "starburst" },
  { name: "Monte Carlo", slug: 'monte-carlo', careerUrl: "https://montecarlo.ai/careers-at-monte-carlo/", platform: 'ashby', platformIdentifier: "montecarlodata" },
  { name: "Boomi", slug: 'boomi', careerUrl: "https://boomi.com/company/careers/", platform: 'ashby', platformIdentifier: "boomi" },
  { name: "SnapLogic", slug: 'snaplogic', careerUrl: "https://www.snaplogic.com/company/careers", platform: 'lever', platformIdentifier: "snaplogic" },
  { name: "UiPath", slug: 'uipath', careerUrl: "https://www.uipath.com/careers", platform: 'ashby', platformIdentifier: "uipath" },
  { name: "Olo", slug: 'olo', careerUrl: "https://www.olo.com/people-culture#careers", platform: 'lever', platformIdentifier: "olo" },
  { name: "Braze", slug: 'braze', careerUrl: "https://www.braze.com/company/careers", platform: 'greenhouse', platformIdentifier: "braze" },
  { name: "Iterable", slug: 'iterable', careerUrl: "https://iterable.com/careers/", platform: 'ashby', platformIdentifier: "iterable" },
  { name: "Sprout Social", slug: 'sprout-social', careerUrl: "https://sproutsocial.com/careers/", platform: 'greenhouse', platformIdentifier: "sproutsocial" },
  { name: "Highspot", slug: 'highspot', careerUrl: "https://www.highspot.com/careers/", platform: 'lever', platformIdentifier: "highspot" },
  { name: "6sense", slug: '6sense', careerUrl: "https://6sense.com/careers", platform: 'greenhouse', platformIdentifier: "6sense" },
  { name: "2U", slug: '2u', careerUrl: "https://2u.com/careers/", platform: 'greenhouse', platformIdentifier: "2u" },
  { name: "Guild Education", slug: 'guild-education', careerUrl: "https://guild.com/careers", platform: 'greenhouse', platformIdentifier: "guild" },
  { name: "LivePerson", slug: 'liveperson', careerUrl: "https://www.liveperson.com/company/careers/", platform: 'greenhouse', platformIdentifier: "liveperson" },
  { name: "Qualtrics", slug: 'qualtrics', careerUrl: "https://www.qualtrics.com/careers/us/en", platform: 'greenhouse', platformIdentifier: "qualtrics" },
  { name: "SurveyMonkey", slug: 'surveymonkey', careerUrl: "https://www.surveymonkey.com/careers/", platform: 'ashby', platformIdentifier: 'surveymonkey' },
  { name: "Mixpanel", slug: 'mixpanel', careerUrl: "https://mixpanel.com/jobs/", platform: 'greenhouse', platformIdentifier: "mixpanel" },
{ name: "Harness", slug: 'harness', careerUrl: "https://www.harness.io/company/careers", platform: 'greenhouse', platformIdentifier: "harnessinc" },
  { name: "Contentful", slug: 'contentful', careerUrl: "https://www.contentful.com/careers/", platform: 'greenhouse', platformIdentifier: "contentful" },
  { name: "Sanity", slug: 'sanity', careerUrl: "https://www.sanity.io/careers", platform: 'ashby', platformIdentifier: "sanity" },
  { name: "Vultr", slug: 'vultr', careerUrl: "https://www.vultr.com/company/careers/", platform: 'ashby', platformIdentifier: "Vultr" },
  { name: "Sonar", slug: 'sonar', careerUrl: "https://www.sonarsource.com/company/careers/", platform: 'lever', platformIdentifier: "sonarsource" },
  { name: "Dashlane", slug: 'dashlane', careerUrl: "https://www.dashlane.com/about/careers", platform: 'greenhouse', platformIdentifier: "dashlane" },
  { name: "SailPoint", slug: 'sailpoint', careerUrl: "https://www.sailpoint.com/company/careers", platform: 'workday', platformIdentifier: "sailpoint|wd1|SailPoint" },
  { name: "Delinea", slug: 'delinea', careerUrl: "https://delinea.com/careers", platform: 'ashby', platformIdentifier: "delinea" },
  { name: "Yubico", slug: 'yubico', careerUrl: "https://www.yubico.com/careers/", platform: 'greenhouse', platformIdentifier: "yubico" },
  // batch2 additions — verified to return jobs (greenhouse) or valid CSRF-protected Workday tenants (422)
  { name: "Gong", slug: 'gong', careerUrl: "https://www.gong.io/careers", platform: 'greenhouse', platformIdentifier: "gongio" },
  { name: "Glean", slug: 'glean', careerUrl: "https://www.glean.com/careers", platform: 'greenhouse', platformIdentifier: "gleanwork" },
  { name: "GreyNoise", slug: 'greynoise', careerUrl: "https://www.greynoise.io/careers", platform: 'greenhouse', platformIdentifier: "greynoiseintelligence" },
  { name: "AON", slug: 'aon', careerUrl: "https://aon.wd1.myworkdayjobs.com", platform: 'icims-jra', platformIdentifier: 'jobs.aon.com' },
  { name: "WTW", slug: 'wtw', careerUrl: "https://careers.wtwco.com", platform: 'smartrecruiters', platformIdentifier: 'wtw' },
  { name: "Charles Schwab", slug: 'charles-schwab', careerUrl: "https://www.schwabjobs.com", platform: 'radancy', platformIdentifier: 'www.schwabjobs.com' },
  // batch7 additions (2026-07-16) — every entry probed AND verified to return jobs at runtime (no CSRF-blocked tenants)
  // Enterprise / Fortune 500 IT
  { name: 'Fiserv', slug: 'fiserv', careerUrl: 'https://careers.fiserv.com', platform: 'workday', platformIdentifier: 'fiserv|wd5|EXT' },
  { name: 'CarMax', slug: 'carmax', careerUrl: 'https://careers.carmax.com', platform: 'workday', platformIdentifier: 'carmax|wd1|External' },
  { name: 'Gartner', slug: 'gartner', careerUrl: 'https://jobs.gartner.com', platform: 'workday', platformIdentifier: 'gartner|wd5|EXT' },
  { name: 'Cardinal Health', slug: 'cardinal-health', careerUrl: 'https://jobs.cardinalhealth.com', platform: 'workday', platformIdentifier: 'cardinalhealth|wd1|EXT' },
  { name: 'McKesson', slug: 'mckesson', careerUrl: 'https://careers.mckesson.com', platform: 'workday', platformIdentifier: 'mckesson|wd3|External_Careers' },
  { name: 'Medtronic', slug: 'medtronic', careerUrl: 'https://jobs.medtronic.com', platform: 'workday', platformIdentifier: 'medtronic|wd1|MedtronicCareers' },
  { name: 'General Motors', slug: 'general-motors', careerUrl: 'https://search-careers.gm.com', platform: 'workday', platformIdentifier: 'generalmotors|wd5|Careers_GM' },
  { name: 'Fannie Mae', slug: 'fannie-mae', careerUrl: 'https://www.fanniemae.com/careers', platform: 'workday', platformIdentifier: 'fanniemae|wd1|FannieMaeCareers' },
  { name: 'Sabre', slug: 'sabre', careerUrl: 'https://www.sabre.com/locations/careers', platform: 'workday', platformIdentifier: 'sabre|wd1|SabreJobs' },
  { name: 'Chewy', slug: 'chewy', careerUrl: 'https://careers.chewy.com', platform: 'workday', platformIdentifier: 'chewy|wd5|External' },
  { name: "Lowe's", slug: 'lowes', careerUrl: 'https://talent.lowes.com', platform: 'workday', platformIdentifier: 'lowes|wd5|LWS_External_CS' },
  { name: 'Caterpillar', slug: 'caterpillar', careerUrl: 'https://careers.caterpillar.com', platform: 'workday', platformIdentifier: 'cat|wd5|CaterpillarCareers' },
  { name: '3M', slug: '3m', careerUrl: 'https://www.3m.com/3M/en_US/careers-us', platform: 'workday', platformIdentifier: '3m|wd1|Search' },
  { name: 'CDW', slug: 'cdw', careerUrl: 'https://www.cdwjobs.com', platform: 'workday', platformIdentifier: 'cdw|wd5|careers' },
  // Consulting / IT services
  { name: 'Kyndryl', slug: 'kyndryl', careerUrl: 'https://careers.kyndryl.com', platform: 'workday', platformIdentifier: 'kyndryl|wd5|KyndrylProfessionalCareers' },
  { name: 'ICF', slug: 'icf', careerUrl: 'https://www.icf.com/careers', platform: 'workday', platformIdentifier: 'icf|wd5|ICFExternal_Career_Site' },
  // Mid-size product companies
  { name: 'Guidewire', slug: 'guidewire', careerUrl: 'https://careers.guidewire.com', platform: 'workday', platformIdentifier: 'guidewire|wd5|External' },
  { name: 'DigitalOcean', slug: 'digitalocean', careerUrl: 'https://www.digitalocean.com/careers', platform: 'greenhouse', platformIdentifier: 'digitalocean98' },
  { name: 'Zocdoc', slug: 'zocdoc', careerUrl: 'https://www.zocdoc.com/about/careers', platform: 'greenhouse', platformIdentifier: 'zocdoc' },
  { name: 'Huntress', slug: 'huntress', careerUrl: 'https://www.huntress.com/careers', platform: 'greenhouse', platformIdentifier: 'huntress' },
  { name: 'Motive', slug: 'motive', careerUrl: 'https://gomotive.com/careers', platform: 'greenhouse', platformIdentifier: 'gomotive' },
  { name: 'Yext', slug: 'yext', careerUrl: 'https://www.yext.com/careers', platform: 'greenhouse', platformIdentifier: 'yext' },
  // Well-funded startups
  { name: 'Addepar', slug: 'addepar', careerUrl: 'https://addepar.com/careers', platform: 'greenhouse', platformIdentifier: 'addepar1' },
  { name: 'Temporal', slug: 'temporal', careerUrl: 'https://temporal.io/careers', platform: 'ashby', platformIdentifier: 'temporal' },
  { name: 'Sierra', slug: 'sierra', careerUrl: 'https://sierra.ai/careers', platform: 'ashby', platformIdentifier: 'sierra' },
  // Cursor: Ashby board 'cursor' is gone (404, 2026-12-06) and cursor.com/careers lists
  // "No open positions at this time" with no ATS behind it. Re-discover before re-adding.
  { name: 'Decagon', slug: 'decagon', careerUrl: 'https://decagon.ai/careers', platform: 'ashby', platformIdentifier: 'decagon' },
  { name: 'Harvey', slug: 'harvey', careerUrl: 'https://www.harvey.ai/careers', platform: 'ashby', platformIdentifier: 'harvey' },
  // batch8 additions (2026-07-17) — every entry probed against the live ATS API AND
  // verified to return jobs through the compiled scrapers at runtime.
  // Enterprise / Fortune 500 IT
  { name: 'HP Inc', slug: 'hp-inc', careerUrl: 'https://jobs.hp.com', platform: 'workday', platformIdentifier: 'hp|wd5|ExternalCareerSite' },
  { name: 'Equinix', slug: 'equinix', careerUrl: 'https://careers.equinix.com', platform: 'workday', platformIdentifier: 'equinix|wd1|External' },
  { name: 'Cloudera', slug: 'cloudera', careerUrl: 'https://www.cloudera.com/careers.html', platform: 'workday', platformIdentifier: 'cloudera|wd5|External_Career' },
  // Identifier is correct (confirmed against the live careers site); the tenant itself has been
  // answering HTTP 502 on every attempt. Upstream outage, not a bad entry.
  { name: 'Ciena', slug: 'ciena', careerUrl: 'https://www.ciena.com/careers', platform: 'workday', platformIdentifier: 'ciena|wd5|Careers' },
  { name: 'RingCentral', slug: 'ringcentral', careerUrl: 'https://www.ringcentral.com/company/careers.html', platform: 'workday', platformIdentifier: 'ringcentral|wd1|RingCentral_Careers' },
  { name: 'athenahealth', slug: 'athenahealth', careerUrl: 'https://www.athenahealth.com/careers', platform: 'workday', platformIdentifier: 'athenahealth|wd1|External' },
  // Mid-size product companies (Greenhouse)
  { name: 'Navan', slug: 'navan', careerUrl: 'https://navan.com/careers', platform: 'greenhouse', platformIdentifier: 'tripactions' },
  { name: 'Ripple', slug: 'ripple', careerUrl: 'https://ripple.com/careers', platform: 'greenhouse', platformIdentifier: 'ripple' },
  { name: 'ClickHouse', slug: 'clickhouse', careerUrl: 'https://clickhouse.com/company/careers', platform: 'ashby', platformIdentifier: 'clickhouse' },
  { name: 'FanDuel', slug: 'fanduel', careerUrl: 'https://www.fanduel.careers', platform: 'greenhouse', platformIdentifier: 'fanduel' },
  { name: 'Checkr', slug: 'checkr', careerUrl: 'https://checkr.com/company/careers', platform: 'greenhouse', platformIdentifier: 'checkr' },
  { name: 'Chainguard', slug: 'chainguard', careerUrl: 'https://www.chainguard.dev/careers', platform: 'greenhouse', platformIdentifier: 'chainguard' },
  { name: 'SeatGeek', slug: 'seatgeek', careerUrl: 'https://seatgeek.com/jobs', platform: 'greenhouse', platformIdentifier: 'seatgeek' },
  { name: 'SingleStore', slug: 'singlestore', careerUrl: 'https://www.singlestore.com/careers', platform: 'greenhouse', platformIdentifier: 'singlestore' },
  { name: 'Couchbase', slug: 'couchbase', careerUrl: 'https://www.couchbase.com/careers', platform: 'greenhouse', platformIdentifier: 'couchbaseinc' },
  { name: 'Collibra', slug: 'collibra', careerUrl: 'https://www.collibra.com/company/careers', platform: 'greenhouse', platformIdentifier: 'collibra' },
  { name: 'Salesloft', slug: 'salesloft', careerUrl: 'https://salesloft.com/company/careers', platform: 'greenhouse', platformIdentifier: 'salesloft' },
  { name: 'Fanatics', slug: 'fanatics', careerUrl: 'https://www.fanaticsinc.com/careers', platform: 'greenhouse', platformIdentifier: 'fanaticsinc' },
  { name: 'Flatiron Health', slug: 'flatiron-health', careerUrl: 'https://flatiron.com/careers', platform: 'greenhouse', platformIdentifier: 'flatironhealth' },
  { name: 'Human Interest', slug: 'human-interest', careerUrl: 'https://humaninterest.com/careers', platform: 'greenhouse', platformIdentifier: 'humaninterest' },
  { name: 'Life360', slug: 'life360', careerUrl: 'https://www.life360.com/careers', platform: 'greenhouse', platformIdentifier: 'life360' },
  { name: 'Alloy', slug: 'alloy', careerUrl: 'https://www.alloy.com/careers', platform: 'greenhouse', platformIdentifier: 'alloy' },
  { name: 'Melio', slug: 'melio', careerUrl: 'https://meliopayments.com/careers', platform: 'greenhouse', platformIdentifier: 'melio' },
  { name: 'Lithic', slug: 'lithic', careerUrl: 'https://lithic.com/careers', platform: 'greenhouse', platformIdentifier: 'lithic' },
  { name: 'Consensys', slug: 'consensys', careerUrl: 'https://consensys.io/careers', platform: 'greenhouse', platformIdentifier: 'consensys' },
  { name: 'Pulumi', slug: 'pulumi', careerUrl: 'https://www.pulumi.com/careers', platform: 'greenhouse', platformIdentifier: 'pulumicorporation' },
  // Mid-size product companies (Lever)
  { name: 'Included Health', slug: 'included-health', careerUrl: 'https://includedhealth.com/careers', platform: 'lever', platformIdentifier: 'includedhealth' },
  { name: 'Match Group', slug: 'match-group', careerUrl: 'https://mtch.com/careers', platform: 'lever', platformIdentifier: 'matchgroup' },
  { name: 'Gopuff', slug: 'gopuff', careerUrl: 'https://www.gopuff.com/careers', platform: 'lever', platformIdentifier: 'gopuff' },
  // AI / dev-tool startups (Ashby)
  { name: 'Cognition', slug: 'cognition', careerUrl: 'https://cognition.ai/careers', platform: 'ashby', platformIdentifier: 'cognition' },
  { name: 'Baseten', slug: 'baseten', careerUrl: 'https://www.baseten.co/careers', platform: 'ashby', platformIdentifier: 'baseten' },
  { name: 'Mercor', slug: 'mercor', careerUrl: 'https://mercor.com/careers', platform: 'ashby', platformIdentifier: 'mercor' },
  { name: 'Suno', slug: 'suno', careerUrl: 'https://suno.com/careers', platform: 'ashby', platformIdentifier: 'suno' },
  { name: 'Abridge', slug: 'abridge', careerUrl: 'https://www.abridge.com/careers', platform: 'ashby', platformIdentifier: 'abridge' },
  { name: 'Headway', slug: 'headway', careerUrl: 'https://headway.co/careers', platform: 'ashby', platformIdentifier: 'headway' },
  { name: 'Warp', slug: 'warp', careerUrl: 'https://www.warp.dev/careers', platform: 'ashby', platformIdentifier: 'warp' },
  { name: 'Astronomer', slug: 'astronomer', careerUrl: 'https://www.astronomer.io/careers', platform: 'ashby', platformIdentifier: 'astronomer' },
  { name: 'Alchemy', slug: 'alchemy', careerUrl: 'https://www.alchemy.com/careers', platform: 'ashby', platformIdentifier: 'alchemy' },
  { name: 'Envoy', slug: 'envoy', careerUrl: 'https://envoy.com/careers', platform: 'ashby', platformIdentifier: 'envoy' },
  { name: 'Mintlify', slug: 'mintlify', careerUrl: 'https://mintlify.com/careers', platform: 'ashby', platformIdentifier: 'mintlify' },
  { name: 'Browserbase', slug: 'browserbase', careerUrl: 'https://www.browserbase.com/careers', platform: 'greenhouse', platformIdentifier: 'browserbaseinc' },
  { name: 'OpenEvidence', slug: 'openevidence', careerUrl: 'https://www.openevidence.com/careers', platform: 'ashby', platformIdentifier: 'openevidence' },
  // Chroma: Ashby board 'trychroma' is gone (404, 2026-12-06); roles are listed on trychroma.com/careers
  // with no dates and applications go by email, so there is no board to read.
  // batch9 additions (2026-07-18) — US IT/software, health insurance, and trading firms.
  // Every entry probed against the live ATS API and confirmed to return jobs.
  // Trading / market-making / exchanges
  { name: 'Virtu Financial', slug: 'virtu-financial', careerUrl: 'https://www.virtu.com/careers', platform: 'greenhouse', platformIdentifier: 'virtu' },
  { name: 'Jump Trading', slug: 'jump-trading', careerUrl: 'https://www.jumptrading.com/careers', platform: 'greenhouse', platformIdentifier: 'jumptrading' },
  { name: 'Tower Research Capital', slug: 'tower-research-capital', careerUrl: 'https://tower-research.com/open-positions', platform: 'greenhouse', platformIdentifier: 'towerresearchcapital' },
  { name: 'Akuna Capital', slug: 'akuna-capital', careerUrl: 'https://akunacapital.com/careers', platform: 'greenhouse', platformIdentifier: 'akunacapital' },
  { name: 'Five Rings', slug: 'five-rings', careerUrl: 'https://fiverings.com/careers', platform: 'greenhouse', platformIdentifier: 'fiveringsllc' },
  { name: 'Clear Street', slug: 'clear-street', careerUrl: 'https://clearstreet.io/careers', platform: 'greenhouse', platformIdentifier: 'clearstreet' },
  { name: 'Schonfeld', slug: 'schonfeld', careerUrl: 'https://www.schonfeld.com/careers', platform: 'greenhouse', platformIdentifier: 'schonfeld' },
  { name: 'Geneva Trading', slug: 'geneva-trading', careerUrl: 'https://genevatrading.com/careers', platform: 'greenhouse', platformIdentifier: 'genevatrading' },
  { name: 'tastytrade', slug: 'tastytrade', careerUrl: 'https://tastytrade.com/careers', platform: 'greenhouse', platformIdentifier: 'tastytrade' },
  { name: 'DriveWealth', slug: 'drivewealth', careerUrl: 'https://www.drivewealth.com/careers', platform: 'greenhouse', platformIdentifier: 'drivewealth' },
  { name: 'Old Mission Capital', slug: 'old-mission-capital', careerUrl: 'https://www.oldmissioncapital.com/careers', platform: 'ashby', platformIdentifier: 'old-mission-capital' },
  { name: 'iCapital', slug: 'icapital', careerUrl: 'https://icapital.com/careers', platform: 'greenhouse', platformIdentifier: 'icapitalnetwork' },
  { name: 'Belvedere Trading', slug: 'belvedere-trading', careerUrl: 'https://www.belvederetrading.com/careers', platform: 'lever', platformIdentifier: 'belvederetrading' },
  { name: 'Kalshi', slug: 'kalshi', careerUrl: 'https://kalshi.com/careers', platform: 'ashby', platformIdentifier: 'kalshi' },
  { name: 'Imprint', slug: 'imprint', careerUrl: 'https://www.imprint.co/careers', platform: 'ashby', platformIdentifier: 'imprint' },
  { name: 'CME Group', slug: 'cme-group', careerUrl: 'https://www.cmegroup.com/careers.html', platform: 'workday', platformIdentifier: 'cmegroup|wd1|cme_careers' },
  { name: 'OCC (Options Clearing)', slug: 'occ', careerUrl: 'https://www.theocc.com/careers', platform: 'workday', platformIdentifier: 'theocc|wd5|Careers' },
  // Health insurance / health IT
  { name: 'HCSC (BCBS IL/TX/NM/OK/MT)', slug: 'hcsc', careerUrl: 'https://careers.hcsc.com', platform: 'workday', platformIdentifier: 'hcsc|wd1|HCSC_External' },
  { name: 'Premera Blue Cross', slug: 'premera-blue-cross', careerUrl: 'https://careers.premera.com', platform: 'workday', platformIdentifier: 'premera|wd5|premera' },
  { name: 'Point32Health', slug: 'point32health', careerUrl: 'https://www.point32health.org/careers', platform: 'workday', platformIdentifier: 'point32health|wd5|THP' },
  { name: 'Healthfirst', slug: 'healthfirst', careerUrl: 'https://healthfirst.org/careers', platform: 'workday', platformIdentifier: 'healthfirst|wd1|healthfirst' },
  { name: 'Waystar', slug: 'waystar', careerUrl: 'https://www.waystar.com/careers', platform: 'workday', platformIdentifier: 'waystar|wd1|waystar' },
  { name: 'R1 RCM', slug: 'r1-rcm', careerUrl: 'https://www.r1rcm.com/careers', platform: 'workday', platformIdentifier: 'r1rcm|wd1|r1rcm' },
  { name: 'Availity', slug: 'availity', careerUrl: 'https://www.availity.com/about-us/careers', platform: 'workday', platformIdentifier: 'availity|wd1|Availity_Careers_US' },
  { name: 'Sidecar Health', slug: 'sidecar-health', careerUrl: 'https://sidecarhealth.com/careers', platform: 'greenhouse', platformIdentifier: 'sidecarhealth' },
  { name: 'Cohere Health', slug: 'cohere-health', careerUrl: 'https://coherehealth.com/careers', platform: 'greenhouse', platformIdentifier: 'coherehealth' },
  { name: 'Garner Health', slug: 'garner-health', careerUrl: 'https://www.getgarner.com/careers', platform: 'greenhouse', platformIdentifier: 'garnerhealth' },
  // IT / software
  { name: 'Genpact', slug: 'genpact', careerUrl: 'https://www.genpact.com/careers', platform: 'workday', platformIdentifier: 'genpact|wd108|External_Careers' },
  { name: 'Analog Devices', slug: 'analog-devices', careerUrl: 'https://www.analog.com/en/careers.html', platform: 'workday', platformIdentifier: 'analogdevices|wd1|External' },
  { name: 'Marvell', slug: 'marvell', careerUrl: 'https://careers.marvell.com', platform: 'workday', platformIdentifier: 'marvell|wd1|marvellcareers' },
  // New US companies (2026-07-20) — verified live Greenhouse boards, non-duplicate
  { name: 'Carvana', slug: 'carvana', careerUrl: 'https://www.carvana.com/careers', platform: 'greenhouse', platformIdentifier: 'carvana' },
  { name: 'Xometry', slug: 'xometry', careerUrl: 'https://www.xometry.com/careers', platform: 'greenhouse', platformIdentifier: 'xometry' },
  { name: 'Sweetgreen', slug: 'sweetgreen', careerUrl: 'https://www.sweetgreen.com/careers', platform: 'greenhouse', platformIdentifier: 'sweetgreen' },
  { name: 'DoubleVerify', slug: 'doubleverify', careerUrl: 'https://doubleverify.com/careers', platform: 'greenhouse', platformIdentifier: 'doubleverify' },
  { name: 'Instawork', slug: 'instawork', careerUrl: 'https://www.instawork.com/careers', platform: 'greenhouse', platformIdentifier: 'instawork' },
  { name: 'Maven Clinic', slug: 'maven-clinic', careerUrl: 'https://www.mavenclinic.com/careers', platform: 'greenhouse', platformIdentifier: 'mavenclinic' },
  { name: 'Ondo Finance', slug: 'ondo', careerUrl: 'https://ondo.finance/careers', platform: 'greenhouse', platformIdentifier: 'ondofinance' },
  { name: 'Tia', slug: 'tia', careerUrl: 'https://www.asktia.com/careers', platform: 'greenhouse', platformIdentifier: 'tia' },
  { name: 'Glossier', slug: 'glossier', careerUrl: 'https://www.glossier.com/careers', platform: 'greenhouse', platformIdentifier: 'glossier' },
  { name: 'Rent the Runway', slug: 'rent-the-runway', careerUrl: 'https://www.renttherunway.com/careers', platform: 'greenhouse', platformIdentifier: 'renttherunway' },
  { name: 'SmartAsset', slug: 'smartasset', careerUrl: 'https://www.smartasset.com/careers', platform: 'greenhouse', platformIdentifier: 'smartasset' },
  { name: 'KAYAK', slug: 'kayak', careerUrl: 'https://www.kayak.com/careers', platform: 'ashby', platformIdentifier: 'kayak' },
  { name: 'Postscript', slug: 'postscript', careerUrl: 'https://postscript.io/careers', platform: 'greenhouse', platformIdentifier: 'postscript' },
  { name: 'Cameo', slug: 'cameo', careerUrl: 'https://www.cameo.com/careers', platform: 'greenhouse', platformIdentifier: 'cameo' },

  // New US employers (2026-08-08) — discovered via discover-companies.mjs +
  // discover-companies-browser.mjs, each verified to return live postings, then
  // reviewed against sample postings to weed out same-name boards belonging to
  // other companies. See "Adding companies to the registry" in CLAUDE.md.
  // ── Greenhouse ─────────────────────────────
  { name: "GoDaddy", slug: 'godaddy', careerUrl: "https://careers.godaddy.com", platform: 'greenhouse', platformIdentifier: "godaddy" },
  { name: "SolarWinds", slug: 'solarwinds', careerUrl: "https://www.solarwinds.com/company/careers", platform: 'greenhouse', platformIdentifier: "solarwinds" },
  { name: "Zuora", slug: 'zuora', careerUrl: "https://www.zuora.com/careers", platform: 'greenhouse', platformIdentifier: "zuora" },
  { name: "Alarm.com", slug: 'alarm-com', careerUrl: "https://www.alarm.com/careers", platform: 'greenhouse', platformIdentifier: "alarmcom" },
  { name: "Dialpad", slug: 'dialpad', careerUrl: "https://www.dialpad.com/careers", platform: 'greenhouse', platformIdentifier: "dialpad" },
  { name: "Nextiva", slug: 'nextiva', careerUrl: "https://www.nextiva.com/careers", platform: 'greenhouse', platformIdentifier: "nextiva" },
  { name: "Neo4j", slug: 'neo4j', careerUrl: "https://neo4j.com/careers", platform: 'greenhouse', platformIdentifier: "neo4j" },
  { name: "Hightouch", slug: 'hightouch', careerUrl: "https://hightouch.com/careers", platform: 'ashby', platformIdentifier: "hightouch" },
  { name: "Astera Labs", slug: 'astera-labs', careerUrl: "https://www.asteralabs.com/careers", platform: 'greenhouse', platformIdentifier: "asteralabs" },
  { name: "Payoneer", slug: 'payoneer', careerUrl: "https://careers.payoneer.com", platform: 'greenhouse', platformIdentifier: "payoneer" },
  { name: "Jane Street", slug: 'jane-street', careerUrl: "https://www.janestreet.com/join-jane-street", platform: 'greenhouse', platformIdentifier: "janestreet" },
  { name: "Tripadvisor", slug: 'tripadvisor', careerUrl: "https://careers.tripadvisor.com", platform: 'greenhouse', platformIdentifier: "tripadvisor" },
  { name: "Upwork", slug: 'upwork', careerUrl: "https://www.upwork.com/careers", platform: 'greenhouse', platformIdentifier: "upwork" },
  { name: "SimpliSafe", slug: 'simplisafe', careerUrl: "https://simplisafe.com/careers", platform: 'greenhouse', platformIdentifier: "simplisafe" },
  { name: "The New York Times", slug: 'the-new-york-times', careerUrl: "https://www.nytco.com/careers", platform: 'greenhouse', platformIdentifier: "thenewyorktimes" },
  { name: "Bridgewater Associates", slug: 'bridgewater-associates', careerUrl: "https://www.bridgewater.com/careers", platform: 'greenhouse', platformIdentifier: "bridgewater89" },
  // ── Lever ──────────────────────────────────
  { name: "Perforce Software", slug: 'perforce-software', careerUrl: "https://www.perforce.com/careers", platform: 'lever', platformIdentifier: "perforce" },
  // ── Ashby ──────────────────────────────────
  { name: "InfluxData", slug: 'influxdata', careerUrl: "https://www.influxdata.com/careers", platform: 'ashby', platformIdentifier: "Influxdata" },
  { name: "Teleport", slug: 'teleport', careerUrl: "https://goteleport.com/careers", platform: 'ashby', platformIdentifier: "goteleport" },
  { name: "Prefect", slug: 'prefect', careerUrl: "https://www.prefect.io/careers", platform: 'ashby', platformIdentifier: "prefect" },
  { name: "NETGEAR", slug: 'netgear', careerUrl: "https://www.netgear.com/about/careers", platform: 'ashby', platformIdentifier: "netgear" },
  { name: "Thumbtack", slug: 'thumbtack', careerUrl: "https://www.thumbtack.com/careers", platform: 'ashby', platformIdentifier: "thumbtack" },
  { name: "Handshake", slug: 'handshake', careerUrl: "https://joinhandshake.com/careers", platform: 'ashby', platformIdentifier: "handshake" },
  // ── SmartRecruiters ────────────────────────
  { name: "Flywire", slug: 'flywire', careerUrl: "https://www.flywire.com/careers", platform: 'smartrecruiters', platformIdentifier: "Flywire1" },
  // ── Workday ────────────────────────────────
  { name: "Aspen Technology", slug: 'aspen-technology', careerUrl: "https://www.aspentech.com/en/careers", platform: 'workday', platformIdentifier: "aspentech|wd5|aspentech" },
  { name: "Workiva", slug: 'workiva', careerUrl: "https://www.workiva.com/careers", platform: 'workday', platformIdentifier: "workiva|wd503|careers" },
  { name: "Duck Creek Technologies", slug: 'duck-creek-technologies', careerUrl: "https://www.duckcreek.com/careers", platform: 'workday', platformIdentifier: "duckcreek|wd1|duckcreekcareers" },
  { name: "SUSE", slug: 'suse', careerUrl: "https://www.suse.com/company/careers", platform: 'workday', platformIdentifier: "suse|wd3|Jobsatsuse" },
  { name: "Lattice Semiconductor", slug: 'lattice-semiconductor', careerUrl: "https://www.latticesemi.com/careers", platform: 'workday', platformIdentifier: "latticesemi|wd5|latticesemiconductorscareers" },
  { name: "SiFive", slug: 'sifive', careerUrl: "https://www.sifive.com/careers", platform: 'workday', platformIdentifier: "sifive|wd1|sifivecareers" },
  { name: "Wolfspeed", slug: 'wolfspeed', careerUrl: "https://www.wolfspeed.com/careers", platform: 'workday', platformIdentifier: "cree|wd108|EXT" },
  { name: "M&T Bank", slug: 'm-t-bank', careerUrl: "https://www.mtb.com/careers", platform: 'workday', platformIdentifier: "mtb|wd5|MTB" },
  { name: "Voya Financial", slug: 'voya-financial', careerUrl: "https://www.voya.com/careers", platform: 'workday', platformIdentifier: "godirect|wd5|voya_jobs" },
  { name: "Q2 Holdings", slug: 'q2-holdings', careerUrl: "https://www.q2.com/careers", platform: 'workday', platformIdentifier: "q2ebanking|wd5|Q2" },
  { name: "Biogen", slug: 'biogen', careerUrl: "https://www.biogen.com/careers", platform: 'workday', platformIdentifier: "biibhr|wd3|external" },
  { name: "Verily", slug: 'verily', careerUrl: "https://verily.com/careers", platform: 'workday', platformIdentifier: "verily|wd1|Verily_Careers" },
  { name: "General Mills", slug: 'general-mills', careerUrl: "https://careers.generalmills.com", platform: 'workday', platformIdentifier: "genmills|wd1|GMI_External_Careers" },
  { name: "Tyson Foods", slug: 'tyson-foods', careerUrl: "https://www.tysonfoods.com/careers", platform: 'workday', platformIdentifier: "tysonfoods|wd5|TSN" },
  { name: "Grubhub", slug: 'grubhub', careerUrl: "https://careers.grubhub.com", platform: 'workday', platformIdentifier: "wonder|wd1|Grubhub_Careers" },
  { name: "CH Robinson", slug: 'ch-robinson', careerUrl: "https://jobs.chrobinson.com", platform: 'workday', platformIdentifier: "chrobinson|wd5|CHRobinson" },
  { name: "Ryder System", slug: 'ryder-system', careerUrl: "https://ryder.com/careers", platform: 'workday', platformIdentifier: "ryder|wd5|RyderCareers" },
  { name: "iHeartMedia", slug: 'iheartmedia', careerUrl: "https://www.iheartmedia.com/careers", platform: 'workday', platformIdentifier: "iheartmedia|wd5|External_iHM" },
  { name: "Live Nation", slug: 'live-nation', careerUrl: "https://www.livenationentertainment.com/careers", platform: 'workday', platformIdentifier: "livenation|wd503|LNExternalSite" },
  { name: "Duke Energy", slug: 'duke-energy', careerUrl: "https://www.duke-energy.com/careers", platform: 'workday', platformIdentifier: "dukeenergy|wd1|search" },
  { name: "Xcel Energy", slug: 'xcel-energy', careerUrl: "https://www.xcelenergy.com/careers", platform: 'workday', platformIdentifier: "xcelenergy|wd1|External" },
  { name: "Synechron", slug: 'synechron', careerUrl: "https://www.synechron.com/careers", platform: 'workday', platformIdentifier: "synechron|wd1|SynechronCareers" },
  { name: "Aerospace Corporation", slug: 'aerospace-corporation', careerUrl: "https://careers.aerospace.org", platform: 'workday', platformIdentifier: "aero|wd5|External" },
  { name: "Dotdash Meredith", slug: 'dotdash-meredith', careerUrl: "https://www.dotdashmeredith.com/careers", platform: 'workday', platformIdentifier: "meredith|wd5|EXT" },
  { name: "Blackbaud", slug: 'blackbaud', careerUrl: "https://careers.blackbaud.com", platform: 'workday', platformIdentifier: "blackbaud|wd1|ExternalCareers" },
  // NXP: 422 on 2026-11-07, but the identifier is the one nxp.com/careers links to and the
  // tenant's own page redirected to Workday's maintenance page (other wd3 tenants were 200).
  // An outage, like Ciena's — re-probe before re-pointing.
  { name: "NXP Semiconductors", slug: 'nxp-semiconductors', careerUrl: "https://www.nxp.com/careers", platform: 'workday', platformIdentifier: "nxp|wd116|careers" },
  { name: "Fifth Third Bank", slug: 'fifth-third-bank', careerUrl: "https://www.53.com/careers", platform: 'workday', platformIdentifier: "fifththird|wd5|53careers" },
  { name: "Regions Bank", slug: 'regions-bank', careerUrl: "https://www.regions.com/about-regions/careers", platform: 'workday', platformIdentifier: "regions|wd5|Regions_Careers" },
  { name: "Huntington Bank", slug: 'huntington-bank', careerUrl: "https://www.huntington.com/careers", platform: 'workday', platformIdentifier: "huntington|wd12|HNBcareers" },
  { name: "GEICO", slug: 'geico', careerUrl: "https://careers.geico.com", platform: 'workday', platformIdentifier: "geico|wd1|External" },
  { name: "nCino", slug: 'ncino', careerUrl: "https://www.ncino.com/careers", platform: 'greenhouse', platformIdentifier: 'ncinoinc' },
  { name: "Labcorp", slug: 'labcorp', careerUrl: "https://careers.labcorp.com", platform: 'workday', platformIdentifier: "labcorp|wd1|External" },
  { name: "Tempus AI", slug: 'tempus-ai', careerUrl: "https://www.tempus.com/careers", platform: 'workday', platformIdentifier: "tempus|wd5|Tempus_Careers" },
  { name: "Procter and Gamble", slug: 'procter-and-gamble', careerUrl: "https://www.pgcareers.com", platform: 'workday', platformIdentifier: "pg|wd5|1000" },
  { name: "Southwest Airlines", slug: 'southwest-airlines', careerUrl: "https://careers.southwestair.com", platform: 'workday', platformIdentifier: "swa|wd1|external" },
  { name: "Turo", slug: 'turo', careerUrl: "https://turo.com/careers", platform: 'workday', platformIdentifier: "turo|wd12|Turo_careers" },
  { name: "Trane Technologies", slug: 'trane-technologies', careerUrl: "https://careers.tranetechnologies.com", platform: 'workday', platformIdentifier: "tranetechnologies|wd12|Trane_Technologies_Careers" },
  { name: "KBR", slug: 'kbr', careerUrl: "https://careers.kbr.com", platform: 'workday', platformIdentifier: "kbr|wd5|KBR_Careers" },


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "Alnylam Pharmaceuticals", slug: 'alnylam-pharmaceuticals', careerUrl: "https://www.alnylam.com/careers", platform: 'greenhouse', platformIdentifier: "alnylampharmaceuticals" },
  { name: "Hasbro", slug: 'hasbro', careerUrl: "https://careers.hasbro.com", platform: 'greenhouse', platformIdentifier: "hasbro" },
  { name: "Bungie", slug: 'bungie', careerUrl: "https://careers.bungie.com", platform: 'greenhouse', platformIdentifier: "bungie" },
  { name: "Nintendo of America", slug: 'nintendo-of-america', careerUrl: "https://careers.nintendo.com", platform: 'greenhouse', platformIdentifier: "nintendo" },
  // ── Lever ──────────────────────────────────
  // ── Ashby ──────────────────────────────────
  // ── SmartRecruiters ────────────────────────
  // ── Workday ────────────────────────────────
  { name: "Dick's Sporting Goods", slug: 'dick-s-sporting-goods', careerUrl: "https://www.dickssportinggoods.jobs", platform: 'workday', platformIdentifier: "dickssportinggoods|wd1|DSG" },
  { name: "Petco", slug: 'petco', careerUrl: "https://careers.petco.com", platform: 'workday', platformIdentifier: "petco|wd504|External" },
  { name: "Wegmans", slug: 'wegmans', careerUrl: "https://jobs.wegmans.com", platform: 'workday', platformIdentifier: "wegmans|wd1|Wegmans" },
  { name: "Land O'Lakes", slug: 'land-o-lakes', careerUrl: "https://www.landolakesinc.com/careers", platform: 'workday', platformIdentifier: "landolakes|wd1|LandOLakes" },
  { name: "Constellation Brands", slug: 'constellation-brands', careerUrl: "https://www.cbrands.com/careers", platform: 'workday', platformIdentifier: "cbrands|wd5|CBI_External_Careers" },
  { name: "Choice Hotels", slug: 'choice-hotels', careerUrl: "https://careers.choicehotels.com", platform: 'workday', platformIdentifier: "choicehotels|wd5|HotelExternal" },
  { name: "Old Dominion Freight Line", slug: 'old-dominion-freight-line', careerUrl: "https://careers.odfl.com", platform: 'workday', platformIdentifier: "odfl|wd1|ODFL_Careers" },
  { name: "Werner Enterprises", slug: 'werner-enterprises', careerUrl: "https://werner.com/careers", platform: 'workday', platformIdentifier: "werner|wd501|Werner" },
  { name: "ConocoPhillips", slug: 'conocophillips', careerUrl: "https://careers.conocophillips.com", platform: 'workday', platformIdentifier: "conocophillips|wd1|External" },
  { name: "American Electric Power", slug: 'american-electric-power', careerUrl: "https://www.aep.com/careers", platform: 'workday', platformIdentifier: "aep|wd1|AEPCareerSite" },
  { name: "Vistra", slug: 'vistra', careerUrl: "https://www.vistracorp.com/careers", platform: 'workday', platformIdentifier: "vst|wd5|vistra_careers" },
  { name: "GE Vernova", slug: 'ge-vernova', careerUrl: "https://www.gevernova.com/careers", platform: 'workday', platformIdentifier: "gevernova|wd5|Vernova_ExternalSite" },
  { name: "Air Products", slug: 'air-products', careerUrl: "https://www.airproducts.com/company/careers", platform: 'workday', platformIdentifier: "airproducts|wd5|AP0001" },
  { name: "Carrier", slug: 'carrier', careerUrl: "https://jobs.carrier.com", platform: 'workday', platformIdentifier: "carrier|wd5|jobs" },
  { name: "Flex", slug: 'flex', careerUrl: "https://flex.com/careers", platform: 'workday', platformIdentifier: "flextronics|wd1|Careers" },
  { name: "Jabil", slug: 'jabil', careerUrl: "https://careers.jabil.com", platform: 'workday', platformIdentifier: "jabil|wd5|Jabil_Careers" },
  { name: "Toyota North America", slug: 'toyota-north-america', careerUrl: "https://www.toyota.com/careers", platform: 'workday', platformIdentifier: "toyota|wd503|TMNA" },
  { name: "Goodyear", slug: 'goodyear', careerUrl: "https://careers.goodyear.com", platform: 'workday', platformIdentifier: "goodyear|wd1|GoodyearCareers" },
  { name: "Zoetis", slug: 'zoetis', careerUrl: "https://careers.zoetis.com", platform: 'workday', platformIdentifier: "zoetis|wd5|zoetis" },
  { name: "Elanco", slug: 'elanco', careerUrl: "https://www.elanco.com/en-us/careers", platform: 'workday', platformIdentifier: "elanco|wd5|External_Career" },
  { name: "ResMed", slug: 'resmed', careerUrl: "https://careers.resmed.com", platform: 'workday', platformIdentifier: "resmed|wd3|Resmed_External_Careers" },
  { name: "Mass General Brigham", slug: 'mass-general-brigham', careerUrl: "https://www.massgeneralbrigham.org/en/careers", platform: 'workday', platformIdentifier: "massgeneralbrigham|wd1|MGBExternal" },
  { name: "NewYork-Presbyterian", slug: 'newyork-presbyterian', careerUrl: "https://careers.nyp.org", platform: 'workday', platformIdentifier: "nyp|wd1|nypcareers" },
  { name: "Geisinger", slug: 'geisinger', careerUrl: "https://jobs.geisinger.org", platform: 'workday', platformIdentifier: "geisinger|wd5|GeisingerExternal" },
  { name: "Sentara Health", slug: 'sentara-health', careerUrl: "https://www.sentara.com/careers", platform: 'workday', platformIdentifier: "sentara|wd1|SCS" },
  { name: "Memorial Sloan Kettering", slug: 'memorial-sloan-kettering', careerUrl: "https://careers.mskcc.org", platform: 'workday', platformIdentifier: "msk|wd108|MSKCC_Careers_Primary" },
  { name: "Auto-Owners Insurance", slug: 'auto-owners-insurance', careerUrl: "https://www.auto-owners.com/careers", platform: 'workday', platformIdentifier: "aoins|wd5|AutoOwners" },
  { name: "Markel", slug: 'markel', careerUrl: "https://www.markel.com/careers", platform: 'workday', platformIdentifier: "markelcorp|wd5|GlobalCareers" },
  { name: "Arch Capital Group", slug: 'arch-capital-group', careerUrl: "https://www.archgroup.com/careers", platform: 'workday', platformIdentifier: "archgroup|wd1|careers" },
  { name: "Securian Financial", slug: 'securian-financial', careerUrl: "https://www.securian.com/careers", platform: 'workday', platformIdentifier: "hq|wd12|Securian_External" },
  { name: "Thrivent", slug: 'thrivent', careerUrl: "https://careers.thrivent.com", platform: 'workday', platformIdentifier: "thrivent|wd5|external" },
  { name: "CNO Financial Group", slug: 'cno-financial-group', careerUrl: "https://careers.cnoinc.com", platform: 'workday', platformIdentifier: "cnoinc|wd5|Careers" },
  { name: "Webster Bank", slug: 'webster-bank', careerUrl: "https://www.websterbank.com/careers", platform: 'workday', platformIdentifier: "websteronline|wd12|WebsterExternalCareerSite" },
  // Apollo Global Management (athene|wd5|Apollo_Careers) omitted — its Workday tenant
  // returns no `postedOn` on any posting, so every job it yields is dropped as undated.
  { name: "The Carlyle Group", slug: 'the-carlyle-group', careerUrl: "https://www.carlyle.com/careers", platform: 'workday', platformIdentifier: "carlyle|wd1|Carlyle" },
  { name: "TIAA", slug: 'tiaa', careerUrl: "https://careers.tiaa.org", platform: 'workday', platformIdentifier: "tiaa|wd1|Search" },
  { name: "AMC Networks", slug: 'amc-networks', careerUrl: "https://www.amcnetworks.com/careers", platform: 'workday', platformIdentifier: "amcn|wd5|amcnetworks" },
  { name: "Unilever", slug: 'unilever', careerUrl: "https://careers.unilever.com", platform: 'workday', platformIdentifier: "unilever|wd3|Unilever_Experienced_Professionals" },
  { name: "Church & Dwight", slug: 'church-dwight', careerUrl: "https://careers.churchdwight.com", platform: 'workday', platformIdentifier: "churchdwight|wd1|chdcareers" },
  { name: "Levi Strauss & Co", slug: 'levi-strauss-co', careerUrl: "https://www.levistrauss.com/work-with-us", platform: 'workday', platformIdentifier: "levistraussandco|wd5|External" },
  { name: "VF Corporation", slug: 'vf-corporation', careerUrl: "https://www.vfc.com/careers", platform: 'workday', platformIdentifier: "vfc|wd5|vfc_careers" },
  { name: "Tapestry", slug: 'tapestry', careerUrl: "https://careers.tapestry.com", platform: 'workday', platformIdentifier: "tapestry|wd108|Tapestry_Careers" },
  { name: "Columbia Sportswear", slug: 'columbia-sportswear', careerUrl: "https://www.columbia.com/careers", platform: 'workday', platformIdentifier: "columbiasportswearcompany|wd5|CSC_Careers" },
  { name: "Deckers Brands", slug: 'deckers-brands', careerUrl: "https://www.deckers.com/careers", platform: 'workday', platformIdentifier: "deckers|wd5|Deckers" },
  { name: "JLL", slug: 'jll', careerUrl: "https://www.jll.com/en-us/careers", platform: 'workday', platformIdentifier: "jll|wd1|jllcareers" },
  { name: "Cushman & Wakefield", slug: 'cushman-wakefield', careerUrl: "https://careers.cushmanwakefield.com", platform: 'workday', platformIdentifier: "cw|wd1|External" },
  { name: "Prologis", slug: 'prologis', careerUrl: "https://www.prologis.com/careers", platform: 'workday', platformIdentifier: "prologis|wd5|Prologis_External_Careers" },
  { name: "Invitation Homes", slug: 'invitation-homes', careerUrl: "https://careers.invitationhomes.com", platform: 'workday', platformIdentifier: "invitationhomes|wd503|INVH" },
  { name: "FMC Corporation", slug: 'fmc-corporation', careerUrl: "https://www.fmc.com/en/careers", platform: 'workday', platformIdentifier: "fmc|wd12|FMC" },
  { name: "Sierra Nevada Corporation", slug: 'sierra-nevada-corporation', careerUrl: "https://www.sncorp.com/careers", platform: 'workday', platformIdentifier: "snc|wd1|SNC_External_Career_Site" },
  { name: "Draper", slug: 'draper', careerUrl: "https://www.draper.com/careers", platform: 'workday', platformIdentifier: "draper|wd5|Draper_Careers" },
  { name: "Silicon Labs", slug: 'silicon-labs', careerUrl: "https://www.silabs.com/about-us/careers", platform: 'workday', platformIdentifier: "silabs|wd1|SiliconlabsCareers" },
  { name: "Entegris", slug: 'entegris', careerUrl: "https://careers.entegris.com", platform: 'workday', platformIdentifier: "entegris|wd1|EntegrisCareers" },
  { name: "Lumentum", slug: 'lumentum', careerUrl: "https://www.lumentum.com/en/careers", platform: 'workday', platformIdentifier: "lumentum|wd5|LITE" },
  { name: "O'Reilly Auto Parts", slug: 'o-reilly-auto-parts', careerUrl: "https://corporate.oreillyauto.com/careers", platform: 'workday', platformIdentifier: "oreillyauto|wd1|oreilly" },
  { name: "Advance Auto Parts", slug: 'advance-auto-parts', careerUrl: "https://jobs.advanceautoparts.com", platform: 'workday', platformIdentifier: "advanceauto|wd5|AdvanceExternalCareers" },
  { name: "GE HealthCare", slug: 'ge-healthcare', careerUrl: "https://careers.gehealthcare.com", platform: 'workday', platformIdentifier: "gehc|wd5|GEHC_ExternalSite" },
  { name: "Stanley Black & Decker", slug: 'stanley-black-decker', careerUrl: "https://www.stanleyblackanddecker.com/careers", platform: 'workday', platformIdentifier: "sbdinc|wd1|Stanley_Black_Decker_Career_Site" },
  { name: "Oshkosh Corporation", slug: 'oshkosh-corporation', careerUrl: "https://careers.oshkoshcorp.com", platform: 'workday', platformIdentifier: "oshkoshcorporation|wd5|Oshkosh" },
  { name: "GSK", slug: 'gsk', careerUrl: "https://jobs.gsk.com", platform: 'workday', platformIdentifier: "gsk|wd5|GSKCareers" },
  { name: "Neurocrine Biosciences", slug: 'neurocrine-biosciences', careerUrl: "https://www.neurocrine.com/careers", platform: 'workday', platformIdentifier: "neurocrine|wd5|Neurocrinecareers" },
  { name: "Trinity Health", slug: 'trinity-health', careerUrl: "https://jobs.trinity-health.org", platform: 'workday', platformIdentifier: "trinityhealth|wd1|Jobs" },
  // Corewell Health (spectrumhealth|wd5|CorewellHealthCareers) omitted — same reason.
  { name: "BMO", slug: 'bmo', careerUrl: "https://jobs.bmo.com", platform: 'workday', platformIdentifier: "bmo|wd3|External" },
  { name: "Raymond James", slug: 'raymond-james', careerUrl: "https://www.raymondjames.com/careers", platform: 'workday', platformIdentifier: "raymondjames|wd1|RaymondJamesCareers" },
  // Blackstone (blackstone|wd1|Blackstone_Careers) omitted — same reason.
  { name: "Skechers", slug: 'skechers', careerUrl: "https://careers.skechers.com", platform: 'workday', platformIdentifier: "skechers|wd5|One-career-site" },
  { name: "Simon Property Group", slug: 'simon-property-group', careerUrl: "https://careers.simon.com", platform: 'workday', platformIdentifier: "simon|wd1|Simon" },
  { name: "Ecolab", slug: 'ecolab', careerUrl: "https://careers.ecolab.com", platform: 'workday', platformIdentifier: "ecolab|wd1|Ecolab_External" },


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "Antora Energy", slug: 'antora-energy', careerUrl: "https://antoraenergy.com/careers", platform: 'greenhouse', platformIdentifier: "antora" },
  { name: "Redwood Materials", slug: 'redwood-materials', careerUrl: "https://www.redwoodmaterials.com/careers", platform: 'greenhouse', platformIdentifier: "redwoodmaterials" },
  { name: "Palmetto", slug: 'palmetto', careerUrl: "https://palmetto.com/careers", platform: 'greenhouse', platformIdentifier: "palmettocleantech" },
  { name: "Pivot Bio", slug: 'pivot-bio', careerUrl: "https://www.pivotbio.com/careers", platform: 'greenhouse', platformIdentifier: "pivotbio" },
  { name: "Misfits Market", slug: 'misfits-market', careerUrl: "https://www.misfitsmarket.com/careers", platform: 'greenhouse', platformIdentifier: "misfitsmarket" },
  { name: "HelloFresh", slug: 'hellofresh', careerUrl: "https://www.hellofresh.com/careers", platform: 'greenhouse', platformIdentifier: "hellofresh" },
  { name: "Built Technologies", slug: 'built-technologies', careerUrl: "https://www.getbuilt.com/careers", platform: 'greenhouse', platformIdentifier: "getbuilt" },
  { name: "BuildOps", slug: 'buildops', careerUrl: "https://buildops.com/careers", platform: 'ashby', platformIdentifier: "buildops" },
  { name: "OpenSpace", slug: 'openspace', careerUrl: "https://www.openspace.ai/careers", platform: 'greenhouse', platformIdentifier: "openspace" },
  { name: "Orchard", slug: 'orchard', careerUrl: "https://orchard.com/careers", platform: 'greenhouse', platformIdentifier: "orchard" },
  { name: "Flexe", slug: 'flexe', careerUrl: "https://www.flexe.com/careers", platform: 'greenhouse', platformIdentifier: "flexe" },
  { name: "Locus Robotics", slug: 'locus-robotics', careerUrl: "https://locusrobotics.com/careers", platform: 'greenhouse', platformIdentifier: "locusrobotics" },
  { name: "Optimal Dynamics", slug: 'optimal-dynamics', careerUrl: "https://www.optimaldynamics.com/careers", platform: 'greenhouse', platformIdentifier: "optimaldynamics" },
  { name: "Path Robotics", slug: 'path-robotics', careerUrl: "https://www.path-robotics.com/careers", platform: 'greenhouse', platformIdentifier: "pathrobotics" },
  { name: "Markforged", slug: 'markforged', careerUrl: "https://markforged.com/careers", platform: 'greenhouse', platformIdentifier: "markforged" },
  { name: "Formlabs", slug: 'formlabs', careerUrl: "https://formlabs.com/careers", platform: 'greenhouse', platformIdentifier: "formlabs" },
  { name: "Carbon", slug: 'carbon', careerUrl: "https://www.carbon3d.com/careers", platform: 'workday', platformIdentifier: "carbon|wd504|carboncareers" },
  { name: "Tulip Interfaces", slug: 'tulip-interfaces', careerUrl: "https://tulip.co/careers", platform: 'greenhouse', platformIdentifier: "tulip" },
  { name: "Fictiv", slug: 'fictiv', careerUrl: "https://www.fictiv.com/careers", platform: 'greenhouse', platformIdentifier: "fictiv" },
  { name: "Honor", slug: 'honor', careerUrl: "https://www.joinhonor.com/careers", platform: 'greenhouse', platformIdentifier: "honor" },
  { name: "Papa", slug: 'papa', careerUrl: "https://www.papa.com/careers", platform: 'greenhouse', platformIdentifier: "papa" },
  { name: "Charlie Health", slug: 'charlie-health', careerUrl: "https://www.charliehealth.com/careers", platform: 'greenhouse', platformIdentifier: "charliehealth" },
  { name: "Boulder Care", slug: 'boulder-care', careerUrl: "https://www.boulder.care/careers", platform: 'greenhouse', platformIdentifier: "bouldercare" },
  { name: "Counterpart", slug: 'counterpart', careerUrl: "https://www.yourcounterpart.com/careers", platform: 'greenhouse', platformIdentifier: "counterpart" },
  { name: "Grove Collaborative", slug: 'grove-collaborative', careerUrl: "https://www.grove.co/careers", platform: 'greenhouse', platformIdentifier: "grovecollaborative" },
  { name: "Thrive Market", slug: 'thrive-market', careerUrl: "https://thrivemarket.com/careers", platform: 'greenhouse', platformIdentifier: "thrivemarket" },
  { name: "iFIT", slug: 'ifit', careerUrl: "https://www.ifit.com/careers", platform: 'greenhouse', platformIdentifier: "ifit" },
  { name: "Vox Media", slug: 'vox-media', careerUrl: "https://www.voxmedia.com/pages/careers", platform: 'greenhouse', platformIdentifier: "voxmedia" },
  { name: "Axios", slug: 'axios', careerUrl: "https://www.axios.com/careers", platform: 'greenhouse', platformIdentifier: "axios" },
  { name: "Hearst", slug: 'hearst', careerUrl: "https://www.hearst.com/careers", platform: 'greenhouse', platformIdentifier: "hearst" },
  { name: "Fandom", slug: 'fandom', careerUrl: "https://www.fandom.com/careers", platform: 'greenhouse', platformIdentifier: "fandom" },
  { name: "Vestwell", slug: 'vestwell', careerUrl: "https://www.vestwell.com/careers", platform: 'greenhouse', platformIdentifier: "vestwell" },
  { name: "Altruist", slug: 'altruist', careerUrl: "https://altruist.com/careers", platform: 'greenhouse', platformIdentifier: "altruist" },
  { name: "HopSkipDrive", slug: 'hopskipdrive', careerUrl: "https://www.hopskipdrive.com/careers", platform: 'greenhouse', platformIdentifier: "hopskipdrive" },
  { name: "Clever", slug: 'clever', careerUrl: "https://clever.com/careers", platform: 'greenhouse', platformIdentifier: "clever" },
  { name: "GoGuardian", slug: 'goguardian', careerUrl: "https://www.goguardian.com/careers", platform: 'greenhouse', platformIdentifier: "goguardian" },
  { name: "Lawmatics", slug: 'lawmatics', careerUrl: "https://www.lawmatics.com/careers", platform: 'greenhouse', platformIdentifier: "lawmatics" },
  { name: "Evolve", slug: 'evolve', careerUrl: "https://evolve.com/careers", platform: 'greenhouse', platformIdentifier: "evolvevacationrental" },
  { name: "Wildlife Studios", slug: 'wildlife-studios', careerUrl: "https://wildlifestudios.com/careers", platform: 'greenhouse', platformIdentifier: "wildlifestudios" },
  { name: "AppLovin", slug: 'applovin', careerUrl: "https://www.applovin.com/careers", platform: 'greenhouse', platformIdentifier: "applovin" },
  { name: "PrizePicks", slug: 'prizepicks', careerUrl: "https://www.prizepicks.com/careers", platform: 'greenhouse', platformIdentifier: "prizepicks" },
  { name: "Underdog", slug: 'underdog', careerUrl: "https://underdogfantasy.com/careers", platform: 'greenhouse', platformIdentifier: 'underdog' },
  { name: "Grailed", slug: 'grailed', careerUrl: "https://www.grailed.com/careers", platform: 'greenhouse', platformIdentifier: "grailed" },
  { name: "7shifts", slug: '7shifts', careerUrl: "https://www.7shifts.com/careers", platform: 'ashby', platformIdentifier: "7shifts" },
  { name: "Legion Technologies", slug: 'legion-technologies', careerUrl: "https://legion.co/careers", platform: 'greenhouse', platformIdentifier: "legion" },
  // ── Lever ──────────────────────────────────
  { name: "Commonwealth Fusion Systems", slug: 'commonwealth-fusion-systems', careerUrl: "https://cfs.energy/careers", platform: 'lever', platformIdentifier: "cfsenergy" },
  { name: "Omnidian", slug: 'omnidian', careerUrl: "https://www.omnidian.com/careers", platform: 'lever', platformIdentifier: "omnidian" },
  { name: "Loadsmart", slug: 'loadsmart', careerUrl: "https://loadsmart.com/careers", platform: 'lever', platformIdentifier: "loadsmart" },
  { name: "Arrive Logistics", slug: 'arrive-logistics', careerUrl: "https://www.arrivelogistics.com/careers", platform: 'lever', platformIdentifier: "arrivelogistics" },
  { name: "Bright Machines", slug: 'bright-machines', careerUrl: "https://www.brightmachines.com/careers", platform: 'lever', platformIdentifier: "brightmachines" },
  { name: "Velo3D", slug: 'velo3d', careerUrl: "https://velo3d.com/careers", platform: 'lever', platformIdentifier: "velo3d" },
  { name: "Protolabs", slug: 'protolabs', careerUrl: "https://www.protolabs.com/careers", platform: 'lever', platformIdentifier: "protolabs" },
  { name: "The Athletic", slug: 'the-athletic', careerUrl: "https://theathletic.com/careers", platform: 'lever', platformIdentifier: "theathletic" },
  { name: "Placemakr", slug: 'placemakr', careerUrl: "https://www.placemakr.com/careers", platform: 'lever', platformIdentifier: "placemakr" },
  { name: "Jam City", slug: 'jam-city', careerUrl: "https://www.jamcity.com/careers", platform: 'lever', platformIdentifier: "jamcity" },
  { name: "Restaurant365", slug: 'restaurant365', careerUrl: "https://www.restaurant365.com/careers", platform: 'lever', platformIdentifier: "restaurant365" },
  { name: "Deputy", slug: 'deputy', careerUrl: "https://www.deputy.com/careers", platform: 'lever', platformIdentifier: "deputy" },
  // ── Ashby ──────────────────────────────────
  { name: "Crusoe Energy", slug: 'crusoe-energy', careerUrl: "https://www.crusoe.ai/careers", platform: 'ashby', platformIdentifier: "Crusoe" },
  { name: "Form Energy", slug: 'form-energy', careerUrl: "https://formenergy.com/careers", platform: 'ashby', platformIdentifier: "formenergy" },
  { name: "Helion Energy", slug: 'helion-energy', careerUrl: "https://www.helionenergy.com/careers", platform: 'ashby', platformIdentifier: "helion" },
  { name: "Aurora Solar", slug: 'aurora-solar', careerUrl: "https://aurorasolar.com/careers", platform: 'ashby', platformIdentifier: "aurorasolar" },
  { name: "Base Power", slug: 'base-power', careerUrl: "https://www.basepowercompany.com/careers", platform: 'ashby', platformIdentifier: "base-power" },
  { name: "Impossible Foods", slug: 'impossible-foods', careerUrl: "https://impossiblefoods.com/careers", platform: 'ashby', platformIdentifier: "impossible-foods" },
  { name: "Higharc", slug: 'higharc', careerUrl: "https://www.higharc.com/careers", platform: 'ashby', platformIdentifier: "higharc" },
  { name: "Homebound", slug: 'homebound', careerUrl: "https://www.homebound.com/careers", platform: 'ashby', platformIdentifier: "Homebound" },
  { name: "MaintainX", slug: 'maintainx', careerUrl: "https://www.getmaintainx.com/careers", platform: 'ashby', platformIdentifier: "maintainx" },
  { name: "Openly", slug: 'openly', careerUrl: "https://openly.com/careers", platform: 'ashby', platformIdentifier: "openly" },
  { name: "Steadily", slug: 'steadily', careerUrl: "https://www.steadily.com/careers", platform: 'ashby', platformIdentifier: "Steadily" },
  { name: "Tonal", slug: 'tonal', careerUrl: "https://www.tonal.com/careers", platform: 'ashby', platformIdentifier: "tonal" },
  { name: "Patreon", slug: 'patreon', careerUrl: "https://www.patreon.com/careers", platform: 'ashby', platformIdentifier: "patreon" },
  { name: "Wealthsimple", slug: 'wealthsimple', careerUrl: "https://www.wealthsimple.com/careers", platform: 'ashby', platformIdentifier: "wealthsimple" },
  { name: "Going", slug: 'going', careerUrl: "https://www.going.com/careers", platform: 'ashby', platformIdentifier: "going" },
  { name: "Second Dinner", slug: 'second-dinner', careerUrl: "https://seconddinner.com/careers", platform: 'ashby', platformIdentifier: "SecondDinner" },
  { name: "Sleeper", slug: 'sleeper', careerUrl: "https://sleeper.com/careers", platform: 'ashby', platformIdentifier: "sleeper" },
  { name: "Genies", slug: 'genies', careerUrl: "https://www.genies.com/careers", platform: 'ashby', platformIdentifier: "genies" },
  { name: "SpotOn", slug: 'spoton', careerUrl: "https://www.spoton.com/careers", platform: 'ashby', platformIdentifier: "spoton" },
  { name: "Homebase", slug: 'homebase', careerUrl: "https://joinhomebase.com/careers", platform: 'ashby', platformIdentifier: "homebase" },
  // ── SmartRecruiters ────────────────────────
  // ── Workday ────────────────────────────────
  { name: "X-energy", slug: 'x-energy', careerUrl: "https://x-energy.com/careers", platform: 'workday', platformIdentifier: "xenergy|wd5|X-energyUS" },
  { name: "Inari", slug: 'inari', careerUrl: "https://inari.com/careers", platform: 'workday', platformIdentifier: "inari|wd108|Inari_Careers" },
  { name: "Stord", slug: 'stord', careerUrl: "https://www.stord.com/careers", platform: 'workday', platformIdentifier: "stord|wd503|Stord_External_Career" },
  { name: "VillageMD", slug: 'villagemd', careerUrl: "https://www.villagemd.com/careers", platform: 'workday', platformIdentifier: "shm|wd5|SummitHealthPhysicians" },
  { name: "Cityblock Health", slug: 'cityblock-health', careerUrl: "https://www.cityblock.com/careers", platform: 'workday', platformIdentifier: "cityblockhealth|wd1|CityblockExternalCareerSite" },
  // agilon health (agilonhealth|wd1|External) omitted — same reason.
  { name: "Purple", slug: 'purple', careerUrl: "https://purple.com/careers", platform: 'workday', platformIdentifier: "purple|wd1|purplecareers" },
  { name: "YETI", slug: 'yeti', careerUrl: "https://www.yeti.com/careers", platform: 'workday', platformIdentifier: "yeticoolers|wd5|YETI" },
  { name: "Conde Nast", slug: 'conde-nast', careerUrl: "https://www.condenast.com/careers", platform: 'workday', platformIdentifier: "condenast|wd115|CondeCareers" },
  { name: "Litera", slug: 'litera', careerUrl: "https://www.litera.com/careers", platform: 'workday', platformIdentifier: "litera|wd12|Litera_Careers" },
  { name: "Shipt", slug: 'shipt', careerUrl: "https://www.shipt.com/careers", platform: 'workday', platformIdentifier: "shipt|wd1|Shipt_External" },

  // Removed 2026-09-26 — no reachable public board, so each failed on every run.
  // Workday entries answered 422 (tenant does not resolve); Greenhouse/Lever/Ashby
  // entries answered 404 (board gone). A name-variant sweep across Greenhouse, Lever,
  // Ashby and SmartRecruiters and a careers-URL discovery pass found no replacement
  // (see the 2026-08-29 repair sweep in CLAUDE.md for the per-company findings).
  // Re-add only through the discovery pipeline once a board is verified.
  //   10x Genomics (greenhouse:10xgenomics)
  //   Cerebral (greenhouse:cerebral)
  //   Cognizant (workday:cognizant|wd1|Cognizant_Careers)
  //   Cornerstone OnDemand (lever:cornerstone)
  //   CyberArk (workday:cyberark|wd5|CyberArk)
  //   DeepMind (greenhouse:deepmind)
  //   Dun & Bradstreet (workday:dnb|wd5|DnBCareers)
  //   Embroker (greenhouse:embroker)
  //   Enphase Energy (workday:enphase|wd5|Enphase_Careers)
  //   Forge Global (greenhouse:forgeglobal)
  //   Goldman Sachs (workday:goldman|wd1|GS_EXT_CAREERS)
  //   Google (workday:google|wd1|External)
  //   Granicus (workday:granicus|wd5|Granicus)
  //   IBM (workday:ibm|wd12|IBM)
  //   Infosys (workday:infosys|wd3|Infosys_Careers)
  //   Instabase (greenhouse:instabase)
  //   Kaiser Permanente (workday:kaiserpermanente|wd3|KP_EXC_SEARCH)
  //   Klarna (workday:klarna|wd5|Klarna)
  //   KPMG (workday:kpmg|wd1|KPMG)
  //   Marqeta (greenhouse:marqeta)
  //   Maximus (workday:maximusfederal|wd5|Maximus)
  //   Meta (workday:metacareers|wd1|Careers)
  //   Monday.com (workday:mondaydotcom|wd5|mondaydotcom)
  //   MSCI (workday:msci|wd3|MSCICareers)
  //   Postman (greenhouse:postman)
  //   Rapid7 (workday:rapid7|wd5|Rapid7)
  //   Retool (workday:retool|wd5|Retool)
  //   Rippling (workday:rippling|wd5|Rippling)
  //   Sage (greenhouse:sage)
  //   SAIC (workday:saic|wd5|SAIC)
  //   Seagate (workday:seagatetechnology|wd3|Seagate)
  //   Shopify (workday:shopify|wd5|Shopify)
  //   Snyk (ashby:snyk)
  //   SolarEdge (workday:solaredge|wd5|SolarEdge)
  //   Splunk (workday:splunk|wd1|External)
  //   TikTok (workday:bytedance|wd1|TikTok)
  //   Tyler Technologies (workday:tylertech|wd5|External)
  //   Vellum (ashby:vellum)
  //   Vimeo (workday:vimeo|wd5|Vimeo)
  //   VMware (workday:vmware|wd1|VMWare)
  //   Westfield Insurance (workday:westfieldinsurance|wd1|Westfield_Careers)
  //   Zelis (workday:zelis|wd1|zeliscareers)

  // Removed 2026-09-26 — duplicate entries. Each re-scraped a board already registered,
  // so its jobs appeared twice, or labelled an acquirer's / another employer's jobs with
  // this name. Check `platform|platformIdentifier` is not already present before adding.
  //   AMD (amd-corp) — duplicate of amd
  //   Qualcomm (qualcomm-corp) — duplicate of qualcomm
  //   Intel (intel-corp) — duplicate of intel
  //   Elastic (elastic-co) — duplicate of elastic
  //   NICE Systems (nice-systems) — duplicate of nice
  //   Public.com (public) — duplicate of public-com
  //   Robinhood (robinhood-careers) — duplicate of robinhood
  //   Robinhood Crypto (robinhood-crypto) — same board as robinhood
  //   U.S. Bank (u-s-bank) — duplicate of u-s-bancorp
  //   Workday (workday-inc) — duplicate of workday
  //   Cigna Group (cigna-group) — duplicate of cigna
  //   Anthem (anthem) — Anthem is Elevance Health; same board as elevance-health
  //   Mellanox (mellanox) — acquired; NVIDIA board, registered as nvidia
  //   Juniper Networks (juniper) — acquired; HPE board, HPE registered as hpe
  //   Juniper Networks (juniper-networks) — acquired; HPE board, HPE registered as hpe
  //   AppDynamics (appdynamics) — acquired; Cisco board, registered as cisco
  //   Splunk (splunk) — acquired; Cisco board, registered as cisco
  //   Split.io (split-io) — acquired; Harness board, registered as harness
  //   Niantic (niantic) — games unit sold to Scopely; Scopely board, registered as scopely
  //   X Corp (x-corp) — merged into xAI; xAI board, registered as xai
  //   Carbon Black (carbon-black) — wrong board: the carbon board is Carbon (3D printing; now workday carbon|wd504); Carbon Black is Broadcom
  //   Mercury Insurance (mercury-insurance) — wrong board: greenhouse:mercury is Mercury (banking)
  //   Sierra Space (sierra-space) — wrong board: ashby:sierra is Sierra (AI)
  //   Toast Tax (toast-tax) — same board as toast


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "Axonius", slug: 'axonius', careerUrl: "https://www.axonius.com/company/careers", platform: 'greenhouse', platformIdentifier: "axonius" },
  { name: "Blend", slug: 'blend', careerUrl: "https://blend.com/company/careers", platform: 'greenhouse', platformIdentifier: "blend" },
  { name: "Branch Metrics", slug: 'branch-metrics', careerUrl: "https://www.branch.io/careers", platform: 'greenhouse', platformIdentifier: "branchmetrics" },
  { name: "Dremio", slug: 'dremio', careerUrl: "https://www.dremio.com/careers", platform: 'greenhouse', platformIdentifier: "dremio" },
  { name: "Earnin", slug: 'earnin', careerUrl: "https://www.earnin.com/careers", platform: 'greenhouse', platformIdentifier: "earnin" },
  { name: "Cortex", slug: 'cortex', careerUrl: "https://www.cortex.io/careers", platform: 'greenhouse', platformIdentifier: "cortex" },
  { name: "Endor Labs", slug: 'endor-labs', careerUrl: "https://www.endorlabs.com/careers", platform: 'greenhouse', platformIdentifier: "endorlabs" },
  { name: "Nooks", slug: 'nooks', careerUrl: "https://www.nooks.ai/careers", platform: 'greenhouse', platformIdentifier: "nooks" },
  { name: "Pave", slug: 'pave', careerUrl: "https://www.pave.com/careers", platform: 'greenhouse', platformIdentifier: "paveakatroveinformationtechnologies" },
  { name: "Turing", slug: 'turing', careerUrl: "https://www.turing.com/careers", platform: 'greenhouse', platformIdentifier: "turing" },
  // ── Lever ──────────────────────────────────
  { name: "Canary Technologies", slug: 'canary-technologies', careerUrl: "https://www.canarytechnologies.com/careers", platform: 'lever', platformIdentifier: "canarytechnologies" },
  { name: "Arcadia", slug: 'arcadia', careerUrl: "https://arcadia.io/careers", platform: 'lever', platformIdentifier: "arcadia" },
  // ── Ashby ──────────────────────────────────
  { name: "EliseAI", slug: 'eliseai', careerUrl: "https://www.eliseai.com/careers", platform: 'ashby', platformIdentifier: "EliseAI" },
  { name: "Intellistack", slug: 'intellistack', careerUrl: "https://www.intellistack.ai/careers", platform: 'ashby', platformIdentifier: "Intellistack" },
  { name: "Kong", slug: 'kong', careerUrl: "https://konghq.com/careers", platform: 'ashby', platformIdentifier: "kong" },
  { name: "Semgrep", slug: 'semgrep', careerUrl: "https://semgrep.dev/careers", platform: 'ashby', platformIdentifier: "semgrep" },
  { name: "Snyk", slug: 'snyk', careerUrl: "https://snyk.io/careers", platform: 'ashby', platformIdentifier: "snyk" },
  { name: "Ambience Healthcare", slug: 'ambience-healthcare', careerUrl: "https://www.ambiencehealthcare.com/careers", platform: 'ashby', platformIdentifier: "ambiencehealthcare" },
  { name: "ButterflyMX", slug: 'butterflymx', careerUrl: "https://butterflymx.com/careers", platform: 'ashby', platformIdentifier: "butterflymx" },
  { name: "Clipboard Health", slug: 'clipboard-health', careerUrl: "https://clipboardhealth.com/careers", platform: 'ashby', platformIdentifier: "clipboard" },
  { name: "Factory", slug: 'factory', careerUrl: "https://www.factory.ai/careers", platform: 'ashby', platformIdentifier: "factory" },
  { name: "Gecko Robotics", slug: 'gecko-robotics', careerUrl: "https://www.geckorobotics.com/careers", platform: 'ashby', platformIdentifier: "gecko-robotics" },
  { name: "Hebbia", slug: 'hebbia', careerUrl: "https://www.hebbia.ai/careers", platform: 'ashby', platformIdentifier: "hebbia-ai" },
  { name: "Mux", slug: 'mux', careerUrl: "https://www.mux.com/jobs", platform: 'ashby', platformIdentifier: "mux" },
  { name: "Pylon", slug: 'pylon', careerUrl: "https://usepylon.com/careers", platform: 'ashby', platformIdentifier: "pylon-labs" },
  { name: "Rain", slug: 'rain', careerUrl: "https://www.rain.xyz/careers", platform: 'ashby', platformIdentifier: "rain" },
  { name: "Rilla", slug: 'rilla', careerUrl: "https://www.rilla.com/careers", platform: 'ashby', platformIdentifier: "rilla" },
  { name: "Scribe", slug: 'scribe', careerUrl: "https://scribehow.com/careers", platform: 'ashby', platformIdentifier: "scribe" },
  { name: "Twelve Labs", slug: 'twelve-labs', careerUrl: "https://www.twelvelabs.io/careers", platform: 'ashby', platformIdentifier: "twelve-labs" },
  { name: "Atlan", slug: 'atlan', careerUrl: "https://atlan.com/careers", platform: 'ashby', platformIdentifier: "atlan" },
  { name: "Unify", slug: 'unify', careerUrl: "https://www.unifygtm.com/careers", platform: 'ashby', platformIdentifier: "unify" },
  { name: "Clay", slug: 'clay', careerUrl: "https://www.clay.com/careers", platform: 'ashby', platformIdentifier: "claylabs" },
  // ── SmartRecruiters ────────────────────────
  // ── Workday ────────────────────────────────
  { name: "GoodRx", slug: 'goodrx', careerUrl: "https://www.goodrx.com/jobs", platform: 'workday', platformIdentifier: "goodrx|wd1|careers" },


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "BitGo", slug: 'bitgo', careerUrl: "https://www.bitgo.com/careers", platform: 'greenhouse', platformIdentifier: "bitgo" },
  { name: "FalconX", slug: 'falconx', careerUrl: "https://www.falconx.io/careers", platform: 'greenhouse', platformIdentifier: "falconx" },
  { name: "Earnest", slug: 'earnest', careerUrl: "https://www.earnest.com/careers", platform: 'greenhouse', platformIdentifier: "earnest" },
  { name: "Upgrade", slug: 'upgrade', careerUrl: "https://www.upgrade.com/careers", platform: 'greenhouse', platformIdentifier: "upgrade" },
  { name: "Figure", slug: 'figure', careerUrl: "https://www.figure.com/careers", platform: 'greenhouse', platformIdentifier: "figure" },
  { name: "Amwell", slug: 'amwell', careerUrl: "https://business.amwell.com/careers", platform: 'greenhouse', platformIdentifier: "amwell" },
  { name: "PathAI", slug: 'pathai', careerUrl: "https://www.pathai.com/careers", platform: 'greenhouse', platformIdentifier: "pathai" },
  { name: "Suki AI", slug: 'suki-ai', careerUrl: "https://www.suki.ai/careers", platform: 'greenhouse', platformIdentifier: "suki" },
  { name: "Tebra", slug: 'tebra', careerUrl: "https://www.tebra.com/careers", platform: 'greenhouse', platformIdentifier: "tebra" },
  { name: "Degreed", slug: 'degreed', careerUrl: "https://degreed.com/careers", platform: 'greenhouse', platformIdentifier: "degreed" },
  { name: "Snorkel AI", slug: 'snorkel-ai', careerUrl: "https://snorkel.ai/careers", platform: 'greenhouse', platformIdentifier: "snorkelai" },
  { name: "Typeface", slug: 'typeface', careerUrl: "https://www.typeface.ai/careers", platform: 'greenhouse', platformIdentifier: "typeface" },
  { name: "Observe.AI", slug: 'observe-ai', careerUrl: "https://www.observe.ai/careers", platform: 'greenhouse', platformIdentifier: "observeai" },
  { name: "Imbue", slug: 'imbue', careerUrl: "https://imbue.com/careers", platform: 'greenhouse', platformIdentifier: "imbue" },
  { name: "Wrike", slug: 'wrike', careerUrl: "https://www.wrike.com/careers", platform: 'greenhouse', platformIdentifier: "wrike" },
  { name: "SmartBear", slug: 'smartbear', careerUrl: "https://smartbear.com/company/careers", platform: 'greenhouse', platformIdentifier: "smartbear" },
  { name: "Sauce Labs", slug: 'sauce-labs', careerUrl: "https://saucelabs.com/company/careers", platform: 'greenhouse', platformIdentifier: "saucelabs" },
  { name: "mabl", slug: 'mabl', careerUrl: "https://www.mabl.com/careers", platform: 'greenhouse', platformIdentifier: "mabl" },
  { name: "Yugabyte", slug: 'yugabyte', careerUrl: "https://www.yugabyte.com/careers", platform: 'greenhouse', platformIdentifier: "yugabyte" },
  { name: "StarTree", slug: 'startree', careerUrl: "https://startree.ai/careers", platform: 'greenhouse', platformIdentifier: "startree" },
  { name: "Imply", slug: 'imply', careerUrl: "https://imply.io/careers", platform: 'greenhouse', platformIdentifier: "imply" },
  { name: "Celigo", slug: 'celigo', careerUrl: "https://www.celigo.com/careers", platform: 'greenhouse', platformIdentifier: "celigo" },
  { name: "Descope", slug: 'descope', careerUrl: "https://www.descope.com/careers", platform: 'greenhouse', platformIdentifier: "descope" },
  { name: "Keeper Security", slug: 'keeper-security', careerUrl: "https://www.keepersecurity.com/careers.html", platform: 'greenhouse', platformIdentifier: "keepersecurity" },
  { name: "Expel", slug: 'expel', careerUrl: "https://expel.com/careers", platform: 'greenhouse', platformIdentifier: "expel" },
  { name: "Salt Security", slug: 'salt-security', careerUrl: "https://salt.security/careers", platform: 'greenhouse', platformIdentifier: "saltsecurity" },
  { name: "Torq", slug: 'torq', careerUrl: "https://torq.io/careers", platform: 'greenhouse', platformIdentifier: "torq" },
  { name: "OneTrust", slug: 'onetrust', careerUrl: "https://www.onetrust.com/careers", platform: 'greenhouse', platformIdentifier: "onetrust" },
  { name: "Nasuni", slug: 'nasuni', careerUrl: "https://www.nasuni.com/careers", platform: 'greenhouse', platformIdentifier: "nasuni" },
  { name: "Lightmatter", slug: 'lightmatter', careerUrl: "https://lightmatter.co/careers", platform: 'greenhouse', platformIdentifier: "lightmatter" },
  { name: "Lob", slug: 'lob', careerUrl: "https://www.lob.com/careers", platform: 'greenhouse', platformIdentifier: "lob" },
  { name: "Narvar", slug: 'narvar', careerUrl: "https://corp.narvar.com/careers", platform: 'greenhouse', platformIdentifier: "narvar" },
  { name: "SpotHero", slug: 'spothero', careerUrl: "https://spothero.com/careers", platform: 'greenhouse', platformIdentifier: "spothero" },
  { name: "Motional", slug: 'motional', careerUrl: "https://motional.com/careers", platform: 'greenhouse', platformIdentifier: "motional" },
  { name: "Liftoff", slug: 'liftoff', careerUrl: "https://liftoff.io/careers", platform: 'greenhouse', platformIdentifier: "liftoff" },
  { name: "Kargo", slug: 'kargo', careerUrl: "https://www.kargo.com/careers", platform: 'greenhouse', platformIdentifier: "kargo" },
  { name: "Zeta Global", slug: 'zeta-global', careerUrl: "https://zetaglobal.com/careers", platform: 'greenhouse', platformIdentifier: "zetaglobal" },
  { name: "Airship", slug: 'airship', careerUrl: "https://www.airship.com/company/careers", platform: 'greenhouse', platformIdentifier: "airship" },
  { name: "Sendbird", slug: 'sendbird', careerUrl: "https://sendbird.com/careers", platform: 'greenhouse', platformIdentifier: "sendbird" },
  { name: "CallRail", slug: 'callrail', careerUrl: "https://www.callrail.com/careers", platform: 'greenhouse', platformIdentifier: "callrail" },
  { name: "GoFundMe", slug: 'gofundme', careerUrl: "https://www.gofundme.com/careers", platform: 'greenhouse', platformIdentifier: "gofundme" },
  { name: "Otter.ai", slug: 'otter-ai', careerUrl: "https://otter.ai/careers", platform: 'greenhouse', platformIdentifier: "otterai" },
  { name: "NinjaOne", slug: 'ninjaone', careerUrl: "https://www.ninjaone.com/careers", platform: 'greenhouse', platformIdentifier: "ninjaone" },
  { name: "Jamf", slug: 'jamf', careerUrl: "https://www.jamf.com/about/careers", platform: 'greenhouse', platformIdentifier: "jamf" },
  { name: "Podium", slug: 'podium', careerUrl: "https://www.podium.com/careers", platform: 'greenhouse', platformIdentifier: "podium81" },
  { name: "Shopmonkey", slug: 'shopmonkey', careerUrl: "https://www.shopmonkey.io/careers", platform: 'greenhouse', platformIdentifier: "shopmonkey" },
  { name: "Arize AI", slug: 'arize-ai', careerUrl: "https://arize.com/careers", platform: 'greenhouse', platformIdentifier: "arizeai" },
  { name: "Gladly", slug: 'gladly', careerUrl: "https://www.gladly.com/careers", platform: 'greenhouse', platformIdentifier: "sagansystems" },
  { name: "Conga", slug: 'conga', careerUrl: "https://conga.com/careers", platform: 'greenhouse', platformIdentifier: "conga" },
  { name: "Pindrop", slug: 'pindrop', careerUrl: "https://www.pindrop.com/careers", platform: 'greenhouse', platformIdentifier: "pindropsecurity" },
  // ── Lever ──────────────────────────────────
  { name: "Clarify Health", slug: 'clarify-health', careerUrl: "https://clarifyhealth.com/careers", platform: 'lever', platformIdentifier: "clarifyhealth" },
  { name: "Mindtickle", slug: 'mindtickle', careerUrl: "https://www.mindtickle.com/careers", platform: 'lever', platformIdentifier: "mindtickle" },
  { name: "People.ai", slug: 'people-ai', careerUrl: "https://people.ai/careers", platform: 'lever', platformIdentifier: "people-ai" },
  { name: "LogRocket", slug: 'logrocket', careerUrl: "https://logrocket.com/careers", platform: 'lever', platformIdentifier: "logrocket" },
  { name: "Samba TV", slug: 'samba-tv', careerUrl: "https://www.samba.tv/careers", platform: 'lever', platformIdentifier: "sambatv" },
  { name: "Bazaarvoice", slug: 'bazaarvoice', careerUrl: "https://www.bazaarvoice.com/careers", platform: 'lever', platformIdentifier: "bazaarvoice" },
  { name: "Everbridge", slug: 'everbridge', careerUrl: "https://www.everbridge.com/about/careers", platform: 'lever', platformIdentifier: "everbridge" },
  { name: "Quantum Metric", slug: 'quantum-metric', careerUrl: "https://www.quantummetric.com/careers", platform: 'lever', platformIdentifier: "quantummetric" },
  // ── Ashby ──────────────────────────────────
  { name: "Gen Digital", slug: 'gen-digital', careerUrl: "https://www.gendigital.com/careers", platform: 'ashby', platformIdentifier: "gen-digital" },
  { name: "Dave", slug: 'dave', careerUrl: "https://dave.com/careers", platform: 'ashby', platformIdentifier: "dave" },
  { name: "Paxos", slug: 'paxos', careerUrl: "https://paxos.com/careers", platform: 'ashby', platformIdentifier: "paxos" },
  { name: "DailyPay", slug: 'dailypay', careerUrl: "https://www.dailypay.com/careers", platform: 'ashby', platformIdentifier: "dailypay" },
  { name: "Cedar", slug: 'cedar', careerUrl: "https://www.cedar.com/careers/open-roles", platform: 'greenhouse', platformIdentifier: "careportalinc" },
  { name: "Nuna", slug: 'nuna', careerUrl: "https://www.nuna.com/careers", platform: 'ashby', platformIdentifier: "nuna" },
  { name: "Rad AI", slug: 'rad-ai', careerUrl: "https://www.radai.com/careers", platform: 'ashby', platformIdentifier: "radai" },
  { name: "Brightwheel", slug: 'brightwheel', careerUrl: "https://mybrightwheel.com/careers", platform: 'ashby', platformIdentifier: "brightwheel" },
  { name: "ClassDojo", slug: 'classdojo', careerUrl: "https://www.classdojo.com/jobs", platform: 'ashby', platformIdentifier: "ClassDojo" },
  { name: "Poolside", slug: 'poolside', careerUrl: "https://poolside.ai/careers", platform: 'ashby', platformIdentifier: "poolside" },
  { name: "Magic", slug: 'magic', careerUrl: "https://magic.dev/careers", platform: 'ashby', platformIdentifier: "magic" },
  { name: "Hyperscience", slug: 'hyperscience', careerUrl: "https://www.hyperscience.com/careers", platform: 'ashby', platformIdentifier: "hyperscience" },
  { name: "Demandbase", slug: 'demandbase', careerUrl: "https://www.demandbase.com/company/careers", platform: 'ashby', platformIdentifier: "demandbase" },
  { name: "Kustomer", slug: 'kustomer', careerUrl: "https://www.kustomer.com/careers", platform: 'ashby', platformIdentifier: "Kustomer" },
  { name: "Ontra", slug: 'ontra', careerUrl: "https://www.ontra.ai/careers", platform: 'ashby', platformIdentifier: "ontra" },
  { name: "Apollo GraphQL", slug: 'apollo-graphql', careerUrl: "https://www.apollographql.com/careers", platform: 'ashby', platformIdentifier: "apollo-graphql" },
  { name: "Tray.ai", slug: 'tray-ai', careerUrl: "https://tray.ai/careers", platform: 'ashby', platformIdentifier: "tray-ai" },
  { name: "Doppler", slug: 'doppler', careerUrl: "https://www.doppler.com/careers", platform: 'ashby', platformIdentifier: "doppler" },
  { name: "Socket", slug: 'socket', careerUrl: "https://socket.dev/careers", platform: 'ashby', platformIdentifier: "socket" },
  { name: "Coder", slug: 'coder', careerUrl: "https://coder.com/careers", platform: 'ashby', platformIdentifier: "Coder" },
  { name: "Etched", slug: 'etched', careerUrl: "https://www.etched.com/careers", platform: 'ashby', platformIdentifier: "etched" },
  { name: "d-Matrix", slug: 'd-matrix', careerUrl: "https://www.d-matrix.ai/careers", platform: 'ashby', platformIdentifier: "d-Matrix" },
  { name: "Mapbox", slug: 'mapbox', careerUrl: "https://www.mapbox.com/careers", platform: 'ashby', platformIdentifier: "Mapbox" },
  { name: "Wistia", slug: 'wistia', careerUrl: "https://wistia.com/about/careers", platform: 'ashby', platformIdentifier: "wistia" },
  { name: "Nylas", slug: 'nylas', careerUrl: "https://www.nylas.com/careers", platform: 'ashby', platformIdentifier: "nylas" },
  { name: "G2", slug: 'g2', careerUrl: "https://company.g2.com/careers", platform: 'ashby', platformIdentifier: "g2" },
  { name: "Tekion", slug: 'tekion', careerUrl: "https://tekion.com/careers", platform: 'ashby', platformIdentifier: "tekion" },
  { name: "Orum", slug: 'orum', careerUrl: "https://orum.com/careers", platform: 'ashby', platformIdentifier: "orum" },
  { name: "Stedi", slug: 'stedi', careerUrl: "https://www.stedi.com/careers", platform: 'ashby', platformIdentifier: "stedi" },
  { name: "Valon", slug: 'valon', careerUrl: "https://www.valon.com/careers", platform: 'ashby', platformIdentifier: "valon" },
  { name: "Jellyfish", slug: 'jellyfish', careerUrl: "https://jellyfish.co/careers", platform: 'ashby', platformIdentifier: "jellyfish" },
  { name: "Assembled", slug: 'assembled', careerUrl: "https://www.assembled.com/careers", platform: 'ashby', platformIdentifier: "assembledhq" },
  { name: "Mutiny", slug: 'mutiny', careerUrl: "https://www.mutinyhq.com/careers", platform: 'ashby', platformIdentifier: "Mutiny" },
  { name: "Sprig", slug: 'sprig', careerUrl: "https://sprig.com/careers", platform: 'ashby', platformIdentifier: "sprig" },
  { name: "Chalk", slug: 'chalk', careerUrl: "https://chalk.ai/careers", platform: 'ashby', platformIdentifier: "chalk" },
  { name: "Inngest", slug: 'inngest', careerUrl: "https://www.inngest.com/careers", platform: 'ashby', platformIdentifier: "inngest" },
  { name: "Bubble", slug: 'bubble', careerUrl: "https://bubble.io/careers", platform: 'ashby', platformIdentifier: "bubble" },
  { name: "LiveRamp", slug: 'liveramp', careerUrl: "https://liveramp.com/careers", platform: 'ashby', platformIdentifier: "liveramp-inc" },
  { name: "Owner.com", slug: 'owner-com', careerUrl: "https://www.owner.com/careers", platform: 'ashby', platformIdentifier: "Owner" },
  // ── SmartRecruiters ────────────────────────
  // ── Workday ────────────────────────────────
  { name: "Alkami Technology", slug: 'alkami-technology', careerUrl: "https://www.alkami.com/careers", platform: 'workday', platformIdentifier: "alkami|wd12|Alkami" },
  { name: "Clearwater Analytics", slug: 'clearwater-analytics', careerUrl: "https://clearwateranalytics.com/careers", platform: 'workday', platformIdentifier: "clearwateranalytics|wd1|Clearwater_Analytics_Careers" },
  { name: "Green Dot", slug: 'green-dot', careerUrl: "https://www.greendot.com/careers", platform: 'workday', platformIdentifier: "greendotcorp|wd1|gdc" },
  { name: "Phreesia", slug: 'phreesia', careerUrl: "https://www.phreesia.com/careers", platform: 'workday', platformIdentifier: "phreesia|wd1|Phreesia" },
  { name: "Evolent", slug: 'evolent', careerUrl: "https://www.evolent.com/careers", platform: 'workday', platformIdentifier: "evolent|wd1|External" },
  { name: "Uniphore", slug: 'uniphore', careerUrl: "https://www.uniphore.com/careers", platform: 'workday', platformIdentifier: "uniphore|wd503|Uniphore" },
  { name: "BrowserStack", slug: 'browserstack', careerUrl: "https://www.browserstack.com/careers", platform: 'workday', platformIdentifier: "browserstack|wd3|External" },
  { name: "Arctic Wolf", slug: 'arctic-wolf', careerUrl: "https://arcticwolf.com/company/careers", platform: 'workday', platformIdentifier: "arcticwolf|wd1|External" },
  { name: "ReliaQuest", slug: 'reliaquest', careerUrl: "https://www.reliaquest.com/careers", platform: 'workday', platformIdentifier: "reliaquest|wd5|ReliaQuest_Careers" },
  { name: "Pax8", slug: 'pax8', careerUrl: "https://www.pax8.com/en-us/careers", platform: 'workday', platformIdentifier: "pax8inc|wd12|Pax8Careers" },
  { name: "Shift4", slug: 'shift4', careerUrl: "https://www.shift4.com/careers", platform: 'workday', platformIdentifier: "shift4payments|wd108|Shift4_External_CareerSite" },
  { name: "Tricentis", slug: 'tricentis', careerUrl: "https://www.tricentis.com/careers", platform: 'workday', platformIdentifier: "tricentis|wd1|Tricentis_Careers" },


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "Abacus Insights", slug: 'abacus-insights', careerUrl: "https://abacusinsights.com/careers", platform: 'greenhouse', platformIdentifier: "abacusinsights" },
  { name: "AlphaSense", slug: 'alphasense', careerUrl: "https://www.alpha-sense.com/careers", platform: 'greenhouse', platformIdentifier: "alphasense" },
  { name: "Amperity", slug: 'amperity', careerUrl: "https://amperity.com/careers", platform: 'greenhouse', platformIdentifier: "amperity" },
  { name: "Apptronik", slug: 'apptronik', careerUrl: "https://apptronik.com/careers", platform: 'greenhouse', platformIdentifier: "apptronik" },
  { name: "Augury", slug: 'augury', careerUrl: "https://www.augury.com/careers", platform: 'greenhouse', platformIdentifier: "augury" },
  { name: "Butterfly Network", slug: 'butterfly-network', careerUrl: "https://www.butterflynetwork.com/careers", platform: 'greenhouse', platformIdentifier: "butterflynetwork" },
  { name: "Chronograph", slug: 'chronograph', careerUrl: "https://www.chronograph.pe/careers", platform: 'greenhouse', platformIdentifier: "chronograph" },
  { name: "Collective Health", slug: 'collective-health', careerUrl: "https://collectivehealth.com/careers", platform: 'greenhouse', platformIdentifier: "collectivehealth" },
  { name: "Corelight", slug: 'corelight', careerUrl: "https://corelight.com/company/careers", platform: 'greenhouse', platformIdentifier: "corelight" },
  { name: "Databento", slug: 'databento', careerUrl: "https://databento.com/careers", platform: 'greenhouse', platformIdentifier: "databento" },
  { name: "Domino Data Lab", slug: 'domino-data-lab', careerUrl: "https://domino.ai/careers", platform: 'greenhouse', platformIdentifier: "dominodatalab" },
  { name: "EnergyHub", slug: 'energyhub', careerUrl: "https://www.energyhub.com/careers", platform: 'greenhouse', platformIdentifier: "energyhub" },
  { name: "Extend", slug: 'extend', careerUrl: "https://www.helloextend.com/careers", platform: 'greenhouse', platformIdentifier: "extend" },
  { name: "Formation Bio", slug: 'formation-bio', careerUrl: "https://www.formation.bio/careers", platform: 'greenhouse', platformIdentifier: "formationbio" },
  { name: "Iterative Health", slug: 'iterative-health', careerUrl: "https://iterative.health/careers", platform: 'greenhouse', platformIdentifier: "iterativehealth" },
  { name: "Kiavi", slug: 'kiavi', careerUrl: "https://www.kiavi.com/careers", platform: 'greenhouse', platformIdentifier: "kiavi" },
  { name: "Lightning AI", slug: 'lightning-ai', careerUrl: "https://lightning.ai/careers", platform: 'greenhouse', platformIdentifier: "lightningai" },
  { name: "Machinify", slug: 'machinify', careerUrl: "https://www.machinify.com/careers", platform: 'greenhouse', platformIdentifier: "machinifyinc" },
  { name: "MNTN", slug: 'mntn', careerUrl: "https://mountain.com/careers", platform: 'greenhouse', platformIdentifier: "mntn" },
  { name: "Nava PBC", slug: 'nava-pbc', careerUrl: "https://www.navapbc.com/careers", platform: 'greenhouse', platformIdentifier: "navapbc" },
  { name: "Obsidian Security", slug: 'obsidian-security', careerUrl: "https://www.obsidiansecurity.com/careers", platform: 'greenhouse', platformIdentifier: "obsidiansecurity" },
  { name: "Pinwheel", slug: 'pinwheel', careerUrl: "https://www.pinwheelapi.com/careers", platform: 'greenhouse', platformIdentifier: "pinwheelapi" },
  { name: "Prenuvo", slug: 'prenuvo', careerUrl: "https://www.prenuvo.com/careers", platform: 'greenhouse', platformIdentifier: "prenuvo" },
  { name: "Qventus", slug: 'qventus', careerUrl: "https://qventus.com/careers", platform: 'greenhouse', platformIdentifier: "qventus" },
  { name: "Quince", slug: 'quince', careerUrl: "https://www.quince.com/careers", platform: 'greenhouse', platformIdentifier: "quince" },
  { name: "UpKeep", slug: 'upkeep', careerUrl: "https://upkeep.com/careers", platform: 'greenhouse', platformIdentifier: "upkeep" },
  { name: "CarGurus", slug: 'cargurus', careerUrl: "https://careers.cargurus.com", platform: 'greenhouse', platformIdentifier: "cargurus" },
  { name: "Verisign", slug: 'verisign', careerUrl: "https://www.verisign.com/en_US/company-information/careers", platform: 'greenhouse', platformIdentifier: "verisign" },
  { name: "Aircall", slug: 'aircall', careerUrl: "https://aircall.io/careers", platform: 'greenhouse', platformIdentifier: "aircallioinc" },
  { name: "OppFi", slug: 'oppfi', careerUrl: "https://www.oppfi.com/careers", platform: 'greenhouse', platformIdentifier: "opploans" },
  { name: "Enova", slug: 'enova', careerUrl: "https://www.enova.com/careers", platform: 'greenhouse', platformIdentifier: "enova" },
  { name: "Oportun", slug: 'oportun', careerUrl: "https://oportun.com/careers", platform: 'greenhouse', platformIdentifier: "oportun" },
  { name: "Mission Lane", slug: 'mission-lane', careerUrl: "https://www.missionlane.com/careers", platform: 'greenhouse', platformIdentifier: "missionlane" },
  { name: "Alpaca", slug: 'alpaca', careerUrl: "https://alpaca.markets/careers", platform: 'greenhouse', platformIdentifier: "alpaca" },
  { name: "Squarepoint Capital", slug: 'squarepoint-capital', careerUrl: "https://www.squarepoint-capital.com/careers", platform: 'greenhouse', platformIdentifier: "squarepointcapital" },
  { name: "PDT Partners", slug: 'pdt-partners', careerUrl: "https://www.pdtpartners.com/careers", platform: 'greenhouse', platformIdentifier: "pdtpartners" },
  { name: "WorldQuant", slug: 'worldquant', careerUrl: "https://www.worldquant.com/career-listing", platform: 'greenhouse', platformIdentifier: "worldquant" },
  { name: "AdvancedMD", slug: 'advancedmd', careerUrl: "https://www.advancedmd.com/careers", platform: 'greenhouse', platformIdentifier: "advancedmd" },
  { name: "Two Chairs", slug: 'two-chairs', careerUrl: "https://www.twochairs.com/careers", platform: 'greenhouse', platformIdentifier: "twochairs" },
  { name: "Freenome", slug: 'freenome', careerUrl: "https://www.freenome.com/careers", platform: 'greenhouse', platformIdentifier: "freenome" },
  { name: "Twist Bioscience", slug: 'twist-bioscience', careerUrl: "https://www.twistbioscience.com/careers", platform: 'greenhouse', platformIdentifier: "twistbioscience" },
  { name: "Luma Health", slug: 'luma-health', careerUrl: "https://www.lumahealth.io/careers", platform: 'greenhouse', platformIdentifier: "lumahealth" },
  { name: "IonQ", slug: 'ionq', careerUrl: "https://ionq.com/careers", platform: 'greenhouse', platformIdentifier: "ionq" },
  { name: "PsiQuantum", slug: 'psiquantum', careerUrl: "https://www.psiquantum.com/careers", platform: 'greenhouse', platformIdentifier: "psiquantum" },
  { name: "Sila Nanotechnologies", slug: 'sila-nanotechnologies', careerUrl: "https://www.silanano.com/careers", platform: 'greenhouse', platformIdentifier: "silananotechnologies" },
  { name: "Figure AI", slug: 'figure-ai', careerUrl: "https://www.figure.ai/careers", platform: 'greenhouse', platformIdentifier: "figureai" },
  { name: "Agility Robotics", slug: 'agility-robotics', careerUrl: "https://www.agilityrobotics.com/careers", platform: 'greenhouse', platformIdentifier: "agilityrobotics" },
  { name: "Nimble Robotics", slug: 'nimble-robotics', careerUrl: "https://www.nimble.ai/careers", platform: 'greenhouse', platformIdentifier: "nimblerobotics" },
  { name: "May Mobility", slug: 'may-mobility', careerUrl: "https://maymobility.com/careers", platform: 'greenhouse', platformIdentifier: "maymobility" },
  { name: "Stack AV", slug: 'stack-av', careerUrl: "https://stackav.com/careers", platform: 'greenhouse', platformIdentifier: "stackav" },
  { name: "Torc Robotics", slug: 'torc-robotics', careerUrl: "https://torc.ai/careers", platform: 'greenhouse', platformIdentifier: "torcrobotics" },
  { name: "Arcesium", slug: 'arcesium', careerUrl: "https://www.arcesium.com/careers", platform: 'greenhouse', platformIdentifier: "arcesiumllc" },
  { name: "Teachable", slug: 'teachable', careerUrl: "https://teachable.com/careers", platform: 'greenhouse', platformIdentifier: "teachablecareers" },
  { name: "Hyperfine", slug: 'hyperfine', careerUrl: "https://hyperfine.io/careers", platform: 'greenhouse', platformIdentifier: "hyperfine53" },
  { name: "True Anomaly", slug: 'true-anomaly', careerUrl: "https://www.trueanomaly.space/careers", platform: 'greenhouse', platformIdentifier: "trueanomalyinc" },
  { name: "K2 Space", slug: 'k2-space', careerUrl: "https://www.k2space.com/careers", platform: 'greenhouse', platformIdentifier: "k2spacecorporation" },
  // ── Lever ──────────────────────────────────
  { name: "Aledade", slug: 'aledade', careerUrl: "https://aledade.com/careers", platform: 'lever', platformIdentifier: "aledade" },
  { name: "Dexterity", slug: 'dexterity', careerUrl: "https://www.dexterity.ai/careers", platform: 'lever', platformIdentifier: "dexterity" },
  { name: "EasyPost", slug: 'easypost', careerUrl: "https://www.easypost.com/careers", platform: 'lever', platformIdentifier: "easypost-2" },
  { name: "FiscalNote", slug: 'fiscalnote', careerUrl: "https://fiscalnote.com/careers", platform: 'lever', platformIdentifier: "fiscalnote" },
  { name: "Lendbuzz", slug: 'lendbuzz', careerUrl: "https://www.lendbuzz.com/careers", platform: 'lever', platformIdentifier: "lendbuzz" },
  { name: "Nomi Health", slug: 'nomi-health', careerUrl: "https://nomihealth.com/careers", platform: 'lever', platformIdentifier: "nomihealth" },
  { name: "Pryon", slug: 'pryon', careerUrl: "https://www.pryon.com/careers", platform: 'lever', platformIdentifier: "pryon" },
  { name: "Rhombus", slug: 'rhombus', careerUrl: "https://www.rhombus.com/careers", platform: 'lever', platformIdentifier: "rhombus-systems" },
  { name: "Swiftly", slug: 'swiftly', careerUrl: "https://www.swiftly.com/careers", platform: 'lever', platformIdentifier: "SwiftlySystems" },
  { name: "Tala", slug: 'tala', careerUrl: "https://tala.co/careers", platform: 'lever', platformIdentifier: "tala" },
  { name: "TrueAccord", slug: 'trueaccord', careerUrl: "https://www.trueaccord.com/careers", platform: 'lever', platformIdentifier: "trueml" },
  { name: "GRAIL", slug: 'grail', careerUrl: "https://grail.com/careers", platform: 'lever', platformIdentifier: "grailbio" },
  { name: "H1", slug: 'h1', careerUrl: "https://h1.co/careers", platform: 'lever', platformIdentifier: "h1" },
  { name: "LeanTaaS", slug: 'leantaas', careerUrl: "https://leantaas.com/careers", platform: 'lever', platformIdentifier: "leantaas" },
  { name: "Instrumentl", slug: 'instrumentl', careerUrl: "https://www.instrumentl.com/careers", platform: 'lever', platformIdentifier: "Instrumentl" },
  { name: "Hermeus", slug: 'hermeus', careerUrl: "https://www.hermeus.com/careers", platform: 'lever', platformIdentifier: "hermeus" },
  { name: "Plus", slug: 'plus', careerUrl: "https://plus.ai/careers", platform: 'lever', platformIdentifier: "plus-2" },
  { name: "Waabi", slug: 'waabi', careerUrl: "https://waabi.ai/careers", platform: 'lever', platformIdentifier: "waabi" },
  { name: "Rigetti Computing", slug: 'rigetti-computing', careerUrl: "https://www.rigetti.com/careers", platform: 'lever', platformIdentifier: "rigetti" },
  // ── Ashby ──────────────────────────────────
  { name: "CloudZero", slug: 'cloudzero', careerUrl: "https://www.cloudzero.com/careers", platform: 'ashby', platformIdentifier: "CloudZero" },
  { name: "CoinTracker", slug: 'cointracker', careerUrl: "https://www.cointracker.io/careers", platform: 'ashby', platformIdentifier: "cointracker" },
  { name: "Column", slug: 'column', careerUrl: "https://column.com/careers", platform: 'ashby', platformIdentifier: "column" },
  { name: "Cyberhaven", slug: 'cyberhaven', careerUrl: "https://www.cyberhaven.com/careers", platform: 'ashby', platformIdentifier: "Cyberhaven" },
  { name: "Dandy", slug: 'dandy', careerUrl: "https://www.meetdandy.com/careers", platform: 'ashby', platformIdentifier: "dandy" },
  { name: "Fieldguide", slug: 'fieldguide', careerUrl: "https://www.fieldguide.io/careers", platform: 'ashby', platformIdentifier: "fieldguide" },
  { name: "Fluidstack", slug: 'fluidstack', careerUrl: "https://www.fluidstack.io/careers", platform: 'ashby', platformIdentifier: "fluidstack" },
  { name: "Grow Therapy", slug: 'grow-therapy', careerUrl: "https://growtherapy.com/careers", platform: 'ashby', platformIdentifier: "grow-therapy" },
  { name: "Laurel", slug: 'laurel', careerUrl: "https://www.laurel.ai/careers", platform: 'ashby', platformIdentifier: "laurel" },
  { name: "Lumos", slug: 'lumos', careerUrl: "https://www.lumos.com/careers", platform: 'ashby', platformIdentifier: "lumos" },
  { name: "Medely", slug: 'medely', careerUrl: "https://medely.com/careers", platform: 'ashby', platformIdentifier: "medely" },
  { name: "Middesk", slug: 'middesk', careerUrl: "https://www.middesk.com/careers", platform: 'ashby', platformIdentifier: "middesk" },
  { name: "Ocrolus", slug: 'ocrolus', careerUrl: "https://www.ocrolus.com/careers", platform: 'ashby', platformIdentifier: "ocrolus" },
  { name: "Onebrief", slug: 'onebrief', careerUrl: "https://www.onebrief.com/careers", platform: 'ashby', platformIdentifier: "onebrief" },
  { name: "OneSchema", slug: 'oneschema', careerUrl: "https://www.oneschema.co/careers", platform: 'ashby', platformIdentifier: "oneschema" },
  { name: "Parafin", slug: 'parafin', careerUrl: "https://www.parafin.com/careers", platform: 'ashby', platformIdentifier: "parafin" },
  { name: "Pomelo Care", slug: 'pomelo-care', careerUrl: "https://www.pomelocare.com/careers", platform: 'ashby', platformIdentifier: "pomelo-care" },
  { name: "Rho", slug: 'rho', careerUrl: "https://www.rho.co/careers", platform: 'ashby', platformIdentifier: "rho" },
  { name: "SentiLink", slug: 'sentilink', careerUrl: "https://www.sentilink.com/careers", platform: 'ashby', platformIdentifier: "sentilink" },
  { name: "Slope", slug: 'slope', careerUrl: "https://www.slope.so/careers", platform: 'ashby', platformIdentifier: "slope" },
  { name: "Snapdocs", slug: 'snapdocs', careerUrl: "https://www.snapdocs.com/careers", platform: 'ashby', platformIdentifier: "snapdocs" },
  { name: "Standard Bots", slug: 'standard-bots', careerUrl: "https://standardbots.com/careers", platform: 'ashby', platformIdentifier: "StandardBots" },
  { name: "Tonic.ai", slug: 'tonic-ai', careerUrl: "https://www.tonic.ai/careers", platform: 'ashby', platformIdentifier: "tonicai" },
  { name: "Turquoise Health", slug: 'turquoise-health', careerUrl: "https://turquoise.health/careers", platform: 'ashby', platformIdentifier: "turquoise-health" },
  { name: "Wealth.com", slug: 'wealth-com', careerUrl: "https://wealth.com/careers", platform: 'ashby', platformIdentifier: "wealth-com" },
  { name: "Weave", slug: 'weave', careerUrl: "https://www.getweave.com/careers", platform: 'ashby', platformIdentifier: "weave" },
  { name: "Wrapbook", slug: 'wrapbook', careerUrl: "https://www.wrapbook.com/careers", platform: 'ashby', platformIdentifier: "wrapbook" },
  { name: "Zus Health", slug: 'zus-health', careerUrl: "https://zushealth.com/careers", platform: 'ashby', platformIdentifier: "zus-health" },
  { name: "SonderMind", slug: 'sondermind', careerUrl: "https://www.sondermind.com/careers", platform: 'ashby', platformIdentifier: "sondermind" },
  { name: "Brightline", slug: 'brightline', careerUrl: "https://www.hellobrightline.com/careers", platform: 'ashby', platformIdentifier: "hellobrightline" },
  { name: "Virta Health", slug: 'virta-health', careerUrl: "https://www.virtahealth.com/careers", platform: 'ashby', platformIdentifier: "virtahealth" },
  { name: "Notable Health", slug: 'notable-health', careerUrl: "https://www.notablehealth.com/careers", platform: 'ashby', platformIdentifier: "notable" },
  { name: "Saronic", slug: 'saronic', careerUrl: "https://www.saronic.com/careers", platform: 'ashby', platformIdentifier: "saronic" },
  { name: "Impulse Space", slug: 'impulse-space', careerUrl: "https://www.impulsespace.com/careers", platform: 'ashby', platformIdentifier: "impulse" },
  { name: "1X Technologies", slug: '1x-technologies', careerUrl: "https://www.1x.tech/careers", platform: 'ashby', platformIdentifier: "1x" },
  { name: "Physical Intelligence", slug: 'physical-intelligence', careerUrl: "https://www.physicalintelligence.company/careers", platform: 'ashby', platformIdentifier: "physicalintelligence" },
  { name: "Vapi", slug: 'vapi', careerUrl: "https://vapi.ai/careers", platform: 'ashby', platformIdentifier: "vapi" },
  { name: "Retell AI", slug: 'retell-ai', careerUrl: "https://www.retellai.com/careers", platform: 'ashby', platformIdentifier: "retell-ai" },
  { name: "Bland AI", slug: 'bland-ai', careerUrl: "https://www.bland.ai/careers", platform: 'ashby', platformIdentifier: "bland" },
  { name: "Unstructured", slug: 'unstructured', careerUrl: "https://unstructured.io/careers", platform: 'ashby', platformIdentifier: "unstructured" },
  { name: "LlamaIndex", slug: 'llamaindex', careerUrl: "https://www.llamaindex.ai/careers", platform: 'ashby', platformIdentifier: "llamaindex" },
  { name: "Braintrust Data", slug: 'braintrust-data', careerUrl: "https://www.braintrust.dev/careers", platform: 'ashby', platformIdentifier: "Braintrust" },
  { name: "Cartesia", slug: 'cartesia', careerUrl: "https://cartesia.ai/careers", platform: 'ashby', platformIdentifier: "cartesia" },
  { name: "Hume AI", slug: 'hume-ai', careerUrl: "https://www.hume.ai/careers", platform: 'ashby', platformIdentifier: "hume-ai" },
  { name: "Luma AI", slug: 'luma-ai', careerUrl: "https://lumalabs.ai/careers", platform: 'ashby', platformIdentifier: "lumaai" },
  { name: "Pika", slug: 'pika', careerUrl: "https://pika.art/careers", platform: 'ashby', platformIdentifier: "pika" },
  { name: "Ideogram", slug: 'ideogram', careerUrl: "https://ideogram.ai/careers", platform: 'ashby', platformIdentifier: "ideogram" },
  { name: "Tavus", slug: 'tavus', careerUrl: "https://www.tavus.io/careers", platform: 'ashby', platformIdentifier: "tavus" },
  { name: "Sesame", slug: 'sesame', careerUrl: "https://www.sesame.com/careers", platform: 'ashby', platformIdentifier: "sesame" },
  { name: "Thinking Machines Lab", slug: 'thinking-machines-lab', careerUrl: "https://thinkingmachines.ai/careers", platform: 'ashby', platformIdentifier: "ThinkingMachines" },
  { name: "Reflection AI", slug: 'reflection-ai', careerUrl: "https://reflection.ai/careers", platform: 'ashby', platformIdentifier: "reflectionai" },
  { name: "Attio", slug: 'attio', careerUrl: "https://attio.com/careers", platform: 'ashby', platformIdentifier: "attio" },
  { name: "Commure", slug: 'commure', careerUrl: "https://www.commure.com/careers", platform: 'ashby', platformIdentifier: "Commure" },
  { name: "Merge", slug: 'merge', careerUrl: "https://merge.dev/careers", platform: 'ashby', platformIdentifier: "merge" },
  { name: "Scribd", slug: 'scribd', careerUrl: "https://www.scribd.com/careers", platform: 'ashby', platformIdentifier: "ScribdInc" },
  // ── SmartRecruiters ────────────────────────
  // ── Workday ────────────────────────────────
  { name: "Apex Fintech Solutions", slug: 'apex-fintech-solutions', careerUrl: "https://apexfintechsolutions.com/careers", platform: 'workday', platformIdentifier: "peak6group|wd1|apexfintechsolutions" },
  { name: "NCR Voyix", slug: 'ncr-voyix', careerUrl: "https://www.ncrvoyix.com/careers", platform: 'workday', platformIdentifier: "ncr|wd1|ext_us" },
  { name: "NCR Atleos", slug: 'ncr-atleos', careerUrl: "https://www.ncratleos.com/careers", platform: 'workday', platformIdentifier: "ncratleos|wd1|ext_atleos_us" },
  { name: "AssetMark", slug: 'assetmark', careerUrl: "https://www.assetmark.com/careers", platform: 'workday', platformIdentifier: "assetmark|wd5|AssetMark_Careers" },
  { name: "ModMed", slug: 'modmed', careerUrl: "https://www.modmed.com/careers", platform: 'workday', platformIdentifier: "modmed|wd501|ModMed12" },
  { name: "Netsmart", slug: 'netsmart', careerUrl: "https://www.ntst.com/careers", platform: 'workday', platformIdentifier: "ntst|wd1|Careers" },
  { name: "WellSky", slug: 'wellsky', careerUrl: "https://wellsky.com/careers", platform: 'workday', platformIdentifier: "wellsky|wd1|WellSkyCareers" },
  { name: "Experity", slug: 'experity', careerUrl: "https://www.experityhealth.com/careers", platform: 'workday', platformIdentifier: "experity|wd108|Experity_Careers" },
  { name: "Alignment Healthcare", slug: 'alignment-healthcare', careerUrl: "https://www.alignmenthealth.com/careers", platform: 'workday', platformIdentifier: "alignmenthealthcare|wd12|ahc_external" },
  { name: "Tandem Diabetes Care", slug: 'tandem-diabetes-care', careerUrl: "https://www.tandemdiabetes.com/careers", platform: 'workday', platformIdentifier: "tandemdiabetes|wd12|tandemdiabetes" },
  { name: "Firefly Aerospace", slug: 'firefly-aerospace', careerUrl: "https://fireflyspace.com/careers", platform: 'workday', platformIdentifier: "fireflyspace|wd115|Firefly" },
  { name: "Bitsight", slug: 'bitsight', careerUrl: "https://www.bitsight.com/careers", platform: 'workday', platformIdentifier: "bitsight|wd1|Bitsight" },


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "Similarweb", slug: 'similarweb', careerUrl: "https://www.similarweb.com/corp/careers", platform: 'greenhouse', platformIdentifier: "similarweb" },
  { name: "Placer.ai", slug: 'placer-ai', careerUrl: "https://www.placer.ai/careers", platform: 'greenhouse', platformIdentifier: "placerlabs" },
  // ── Lever ──────────────────────────────────
  { name: "Contentsquare", slug: 'contentsquare', careerUrl: "https://contentsquare.com/careers", platform: 'lever', platformIdentifier: "contentsquare" },
  { name: "Pigment", slug: 'pigment', careerUrl: "https://www.pigment.com/careers", platform: 'lever', platformIdentifier: "pigment" },
  // ── Ashby ──────────────────────────────────
  { name: "Ashby", slug: 'ashby', careerUrl: "https://www.ashbyhq.com/careers", platform: 'ashby', platformIdentifier: "ashby" },
  // ── SmartRecruiters ────────────────────────
  { name: "HireVue", slug: 'hirevue', careerUrl: "https://www.hirevue.com/careers", platform: 'smartrecruiters', platformIdentifier: "hirevue" },
  // ── Workday ────────────────────────────────
  { name: "Comscore", slug: 'comscore', careerUrl: "https://www.comscore.com/About/Careers", platform: 'workday', platformIdentifier: "comscore|wd5|External" },
  { name: "BlackLine", slug: 'blackline', careerUrl: "https://careers.blackline.com", platform: 'workday', platformIdentifier: "blackline|wd108|BlackLineCareers" },
  { name: "Guidehouse", slug: 'guidehouse', careerUrl: "https://guidehouse.com/careers", platform: 'workday', platformIdentifier: "guidehouse|wd1|External" },
  { name: "Huron Consulting", slug: 'huron-consulting', careerUrl: "https://www.huronconsultinggroup.com/careers", platform: 'workday', platformIdentifier: "huron|wd1|huroncareers" },
  { name: "Fractal Analytics", slug: 'fractal-analytics', careerUrl: "https://fractal.ai/careers", platform: 'workday', platformIdentifier: "fractal|wd1|Careers" },
  { name: "LexisNexis Risk Solutions", slug: 'lexisnexis-risk-solutions', careerUrl: "https://risk.lexisnexis.com/about-us/careers", platform: 'workday', platformIdentifier: "relx|wd3|RiskSolutions" },

  // ── Airlines (2026-11-29) ──────────────────────────────────────────────
  // Hosts read from each airline's own career page, then scraped: every board returned
  // dated postings. Southwest is registered above; Frontier and Sun Country (UKG) and Mesa
  // (ADP) are in the auto-discovered blocks below. Not addable: Alaska/Hawaiian and Spirit,
  // whose iCIMS portals are behind a bot check. The Ashby boards "frontier", "breeze" and
  // "envoy" are other companies, not the airlines.
  { name: "Delta Air Lines", slug: 'delta-air-lines', careerUrl: "https://www.delta.com/us/en/careers/overview", platform: 'avature', platformIdentifier: "delta.avature.net|en_US/careers" },
  { name: "United Airlines", slug: 'united-airlines', careerUrl: "https://careers.united.com", platform: 'phenom', platformIdentifier: "careers.united.com" },
  { name: "American Airlines", slug: 'american-airlines', careerUrl: "https://jobs.aa.com", platform: 'successfactors', platformIdentifier: "jobs.aa.com" },
  { name: "JetBlue", slug: 'jetblue', careerUrl: "https://careers.jetblue.com", platform: 'successfactors', platformIdentifier: "careers.jetblue.com" },
  { name: "SkyWest Airlines", slug: 'skywest-airlines', careerUrl: "https://www.skywest.com/skywest-airline-jobs", platform: 'icims', platformIdentifier: "skywest" },
  { name: "PSA Airlines", slug: 'psa-airlines', careerUrl: "https://www.psaairlines.com/careers", platform: 'icims', platformIdentifier: "psaairlines" },
  { name: "Envoy Air", slug: 'envoy-air', careerUrl: "https://www.envoyair.com/careers", platform: 'icims', platformIdentifier: "envoyair" },
  { name: "Allegiant Air", slug: 'allegiant-air', careerUrl: "https://www.allegiantair.com/careers", platform: 'lever', platformIdentifier: "allegiantair" },
  { name: "Piedmont Airlines", slug: 'piedmont-airlines', careerUrl: "https://piedmont-airlines.com/careers", platform: 'workday', platformIdentifier: "aaregional|wd503|search" },


  // ── Auto-discovered (verified via ATS API) ─────────────────────────────
  // ── Greenhouse ─────────────────────────────
  { name: "Nebius", slug: 'nebius', careerUrl: "https://job-boards.greenhouse.io/nebius", platform: 'greenhouse', platformIdentifier: "nebius" },
  { name: "Celonis", slug: 'celonis', careerUrl: "https://job-boards.greenhouse.io/celonis", platform: 'greenhouse', platformIdentifier: "celonis" },
  { name: "Oddball", slug: 'oddball', careerUrl: "https://job-boards.greenhouse.io/oddball", platform: 'greenhouse', platformIdentifier: "oddball" },
  { name: "Atoms", slug: 'atoms', careerUrl: "https://job-boards.greenhouse.io/atoms", platform: 'greenhouse', platformIdentifier: "atoms" },
  { name: "Two Six Technologies", slug: 'two-six-technologies', careerUrl: "https://job-boards.greenhouse.io/twosixtechnologies", platform: 'greenhouse', platformIdentifier: "twosixtechnologies" },
  { name: "Customer.io", slug: 'customer-io', careerUrl: "https://job-boards.greenhouse.io/customerio", platform: 'greenhouse', platformIdentifier: "customerio" },
  { name: "CLEAR", slug: 'clear', careerUrl: "https://job-boards.greenhouse.io/clear", platform: 'greenhouse', platformIdentifier: "clear" },
  { name: "Fleetio", slug: 'fleetio', careerUrl: "https://job-boards.greenhouse.io/fleetio", platform: 'greenhouse', platformIdentifier: "fleetio" },
  { name: "Defense Unicorns", slug: 'defense-unicorns', careerUrl: "https://job-boards.greenhouse.io/defenseunicorns", platform: 'greenhouse', platformIdentifier: "defenseunicorns" },
  { name: "Nearform", slug: 'nearform', careerUrl: "https://job-boards.greenhouse.io/nearform", platform: 'greenhouse', platformIdentifier: "nearform" },
  { name: "Otter", slug: 'otter', careerUrl: "https://job-boards.greenhouse.io/otter", platform: 'greenhouse', platformIdentifier: "otter" },
  { name: "Crunchyroll", slug: 'crunchyroll', careerUrl: "https://job-boards.greenhouse.io/crunchyroll", platform: 'greenhouse', platformIdentifier: "crunchyroll" },
  { name: "The Trade Desk", slug: 'the-trade-desk', careerUrl: "https://job-boards.greenhouse.io/thetradedesk", platform: 'greenhouse', platformIdentifier: "thetradedesk" },
  { name: "GRVTY", slug: 'grvty', careerUrl: "https://job-boards.greenhouse.io/grvty", platform: 'greenhouse', platformIdentifier: "grvty" },
  { name: "Automox", slug: 'automox', careerUrl: "https://job-boards.greenhouse.io/automox", platform: 'greenhouse', platformIdentifier: "automox" },
  { name: "Mozilla", slug: 'mozilla', careerUrl: "https://job-boards.greenhouse.io/mozilla", platform: 'greenhouse', platformIdentifier: "mozilla" },
  { name: "FormativGroup", slug: 'formativgroup', careerUrl: "https://job-boards.greenhouse.io/formativgroup", platform: 'greenhouse', platformIdentifier: "formativgroup" },
  { name: "Empower Pharmacy", slug: 'empower-pharmacy', careerUrl: "https://job-boards.greenhouse.io/empowerpharmacy", platform: 'greenhouse', platformIdentifier: "empowerpharmacy" },
  { name: "RVO Health", slug: 'rvo-health', careerUrl: "https://job-boards.greenhouse.io/rvohealth", platform: 'greenhouse', platformIdentifier: "rvohealth" },
  { name: "MKS2 Technologies", slug: 'mks2-technologies', careerUrl: "https://job-boards.greenhouse.io/mks2technologies", platform: 'greenhouse', platformIdentifier: "mks2technologies" },
  { name: "dscout", slug: 'dscout', careerUrl: "https://job-boards.greenhouse.io/dscout", platform: 'greenhouse', platformIdentifier: "dscout" },
  { name: "Mattermost", slug: 'mattermost', careerUrl: "https://job-boards.greenhouse.io/mattermost", platform: 'greenhouse', platformIdentifier: "mattermost" },
  { name: "Geotab", slug: 'geotab', careerUrl: "https://job-boards.greenhouse.io/geotab", platform: 'greenhouse', platformIdentifier: "geotab" },
  { name: "Onyx Odds", slug: 'onyx-odds', careerUrl: "https://job-boards.greenhouse.io/onyxodds", platform: 'greenhouse', platformIdentifier: "onyxodds" },
  { name: "Doppel", slug: 'doppel', careerUrl: "https://job-boards.greenhouse.io/doppel", platform: 'greenhouse', platformIdentifier: "doppel" },
  // ── Lever ──────────────────────────────────
  { name: "Toptal", slug: 'toptal', careerUrl: "https://jobs.lever.co/toptal", platform: 'lever', platformIdentifier: "toptal" },
  { name: "Agile Defense", slug: 'agile-defense', careerUrl: "https://jobs.lever.co/agile-defense", platform: 'lever', platformIdentifier: "agile-defense" },
  { name: "Panopto", slug: 'panopto', careerUrl: "https://jobs.lever.co/panopto", platform: 'lever', platformIdentifier: "panopto" },
  { name: "Bounteous", slug: 'bounteous', careerUrl: "https://jobs.lever.co/bounteous", platform: 'lever', platformIdentifier: "bounteous" },
  { name: "CertiK", slug: 'certik', careerUrl: "https://jobs.lever.co/certik", platform: 'lever', platformIdentifier: "certik" },
  // ── Ashby ──────────────────────────────────
  { name: "TRM Labs", slug: 'trm-labs', careerUrl: "https://jobs.ashbyhq.com/trm-labs", platform: 'ashby', platformIdentifier: "trm-labs" },
  { name: "Airwallex", slug: 'airwallex', careerUrl: "https://jobs.ashbyhq.com/airwallex", platform: 'ashby', platformIdentifier: "airwallex" },
  { name: "TELUS Digital", slug: 'telus-digital', careerUrl: "https://jobs.ashbyhq.com/telus-digital", platform: 'ashby', platformIdentifier: "telus-digital" },
  { name: "Plaud", slug: 'plaud', careerUrl: "https://jobs.ashbyhq.com/plaud", platform: 'ashby', platformIdentifier: "plaud" },
  { name: "Ellipsis Health", slug: 'ellipsis-health', careerUrl: "https://jobs.ashbyhq.com/ellipsis-health", platform: 'ashby', platformIdentifier: "ellipsis-health" },
  { name: "Twenty", slug: 'twenty', careerUrl: "https://jobs.ashbyhq.com/twenty", platform: 'ashby', platformIdentifier: "twenty" },
  { name: "Swoop", slug: 'swoop', careerUrl: "https://jobs.ashbyhq.com/swoop", platform: 'ashby', platformIdentifier: "swoop" },
  { name: "Hercules", slug: 'hercules', careerUrl: "https://jobs.ashbyhq.com/hercules", platform: 'ashby', platformIdentifier: "hercules" },
  { name: "Quartermaster", slug: 'quartermaster', careerUrl: "https://jobs.ashbyhq.com/quartermaster", platform: 'ashby', platformIdentifier: "quartermaster" },
  { name: "Cantina Labs", slug: 'cantina-labs', careerUrl: "https://jobs.ashbyhq.com/cantina", platform: 'ashby', platformIdentifier: "cantina" },
  // ── SmartRecruiters ────────────────────────
  // ── Workday ────────────────────────────────

  // ── Large US employers (2026-11-29) ────────────────────────────────────
  // Found from each company's own career page and scraped: all returned dated US jobs.
  // Not added: RTX (= "Raytheon Technologies" above), Warner Bros. Discovery (= "HBO Max"
  // above), Discover (now Capital One's board), Global Payments (Worldpay's board, nothing
  // recent or US), Progressive / SAIC (0 jobs read), Otis (no US job in the newest 40).
  // NetApp and Mayo Clinic are below, on their Eightfold boards (their older SuccessFactors /
  // Radancy sites read 0 jobs or broken titles).
  { name: "Pfizer", slug: 'pfizer', careerUrl: "https://www.pfizer.com/about/careers", platform: 'workday', platformIdentifier: "pfizer|wd1|PfizerCareers" },
  { name: "Coca-Cola", slug: 'coca-cola', careerUrl: "https://careers.coca-colacompany.com", platform: 'workday', platformIdentifier: "coke|wd1|coca-cola-careers" },
  { name: "Thermo Fisher Scientific", slug: 'thermo-fisher-scientific', careerUrl: "https://jobs.thermofisher.com", platform: 'phenom', platformIdentifier: "jobs.thermofisher.com" },
  { name: "Danaher", slug: 'danaher', careerUrl: "https://jobs.danaher.com", platform: 'phenom', platformIdentifier: "jobs.danaher.com" },
  { name: "UPS", slug: 'ups', careerUrl: "https://www.jobs-ups.com", platform: 'phenom', platformIdentifier: "www.jobs-ups.com" },
  { name: "Activision Blizzard", slug: 'activision-blizzard', careerUrl: "https://careers.activisionblizzard.com", platform: 'phenom', platformIdentifier: "careers.activisionblizzard.com" },
  { name: "Boston Scientific", slug: 'boston-scientific', careerUrl: "https://jobs.bostonscientific.com", platform: 'successfactors', platformIdentifier: "jobs.bostonscientific.com" },
  { name: "Paramount", slug: 'paramount', careerUrl: "https://careers.paramount.com", platform: 'successfactors', platformIdentifier: "careers.paramount.com" },
  { name: "ExxonMobil", slug: 'exxonmobil', careerUrl: "https://jobs.exxonmobil.com", platform: 'successfactors', platformIdentifier: "jobs.exxonmobil.com" },
  { name: "NextEra Energy", slug: 'nextera-energy', careerUrl: "https://jobs.nexteraenergy.com", platform: 'successfactors', platformIdentifier: "jobs.nexteraenergy.com" },
  { name: "Charter Communications", slug: 'charter-communications', careerUrl: "https://jobs.spectrum.com", platform: 'radancy', platformIdentifier: "jobs.spectrum.com" },
  { name: "Synchrony", slug: 'synchrony', careerUrl: "https://www.synchronycareers.com", platform: 'radancy', platformIdentifier: "www.synchronycareers.com" },


  // ── Auto-discovered (2026-11-29; verified against the live board) ─────
  // ── eightfold ──
  { name: "Lam Research", slug: 'lam-research', careerUrl: "https://careers.lamresearch.com", platform: 'eightfold', platformIdentifier: "careers.lamresearch.com|lamresearch.com" },
  { name: "Eaton", slug: 'eaton', careerUrl: "https://www.eaton.com/us/en-us/company/careers.html", platform: 'eightfold', platformIdentifier: "eaton.eightfold.ai|eaton.com" },
  { name: "NetApp", slug: 'netapp', careerUrl: "https://careers.netapp.com", platform: 'eightfold', platformIdentifier: "netapp.eightfold.ai|netapp.com" },
  { name: "Mayo Clinic", slug: 'mayo-clinic', careerUrl: "https://jobs.mayoclinic.org", platform: 'eightfold', platformIdentifier: "app.eightfold.ai|mc.org" },
  // ── oracle-orc ──
  { name: "Marriott International", slug: 'marriott-international', careerUrl: "https://careers.marriott.com", platform: 'oracle-orc', platformIdentifier: "ejwl.fa.us2.oraclecloud.com|CX" },
  { name: "Hilton", slug: 'hilton', careerUrl: "https://jobs.hilton.com", platform: 'oracle-orc', platformIdentifier: "efet.fa.us2.oraclecloud.com|CX_1" },
  { name: "Kroger", slug: 'kroger', careerUrl: "https://www.krogerfamilycareers.com", platform: 'oracle-orc', platformIdentifier: "eluq.fa.us2.oraclecloud.com|CX_2001" },
  { name: "Sherwin-Williams", slug: 'sherwin-williams', careerUrl: "https://careers.sherwin-williams.com", platform: 'oracle-orc', platformIdentifier: "ejhp.fa.us6.oraclecloud.com|CX_2" },
  // ── radancy ──
  { name: "Chevron", slug: 'chevron', careerUrl: "https://careers.chevron.com", platform: 'radancy', platformIdentifier: "careers.chevron.com" },
  { name: "Ford Motor Company", slug: 'ford-motor-company', careerUrl: "https://corporate.ford.com/careers.html", platform: 'radancy', platformIdentifier: "www.careers.ford.com" },
  // ── icims-jra ──
  { name: "Booking Holdings", slug: 'booking-holdings', careerUrl: "https://jobs.booking.com", platform: 'icims-jra', platformIdentifier: "jobs.booking.com" },
  { name: "Paychex", slug: 'paychex', careerUrl: "https://careers.paychex.com", platform: 'icims-jra', platformIdentifier: "careers.paychex.com" },
  { name: "PepsiCo", slug: 'pepsico', careerUrl: "https://www.pepsicojobs.com", platform: 'icims-jra', platformIdentifier: "www.pepsicojobs.com" },


  // ── Auto-discovered (2026-11-29; verified against the live board) ─────
  // ── ukg ──
  { name: "Sun Country Airlines", slug: 'sun-country-airlines', careerUrl: "https://recruiting2.ultipro.com/SUN1000SUNCO/JobBoard/5882c1c5-18e3-8740-5e61-37d8f7574d64/?q=&o=postedDateDesc", platform: 'ukg', platformIdentifier: "recruiting2.ultipro.com|SUN1000SUNCO|5882c1c5-18e3-8740-5e61-37d8f7574d64" },
  { name: "Frontier Airlines", slug: 'frontier-airlines', careerUrl: "https://recruiting2.ultipro.com/FRO1003FTAIR/JobBoard/1efcf859-1b48-4a31-b014-ef62bdcab988/?q=&o=postedDateDesc", platform: 'ukg', platformIdentifier: "recruiting2.ultipro.com|FRO1003FTAIR|1efcf859-1b48-4a31-b014-ef62bdcab988" },
  // ── jobvite ──
  { name: "Nutanix", slug: 'nutanix', careerUrl: "https://jobs.jobvite.com/nutanix/jobs", platform: 'jobvite', platformIdentifier: "nutanix" },
  { name: "Egnyte", slug: 'egnyte', careerUrl: "https://jobs.jobvite.com/egnyte/jobs", platform: 'jobvite', platformIdentifier: "egnyte" },
  // ── bamboohr ──
  { name: "Arctiq", slug: 'arctiq', careerUrl: "https://arctiq.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "arctiq" },
  { name: "ProCircular", slug: 'procircular', careerUrl: "https://procircular.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "procircular" },
  { name: "Prometheus Group", slug: 'prometheus-group', careerUrl: "https://prometheusgroup.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "prometheusgroup" },
  { name: "Mujin", slug: 'mujin', careerUrl: "https://mujin.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "mujin" },
  // ── adp ──
  { name: "Mesa Airlines", slug: 'mesa-airlines', careerUrl: "https://myjobs.adp.com/mesaexternal/cx/job-listing", platform: 'adp', platformIdentifier: "mesaexternal" },


  // ── Auto-discovered (2026-11-29; verified against the live board) ─────
  // ── taleo ──
  { name: "HDR", slug: 'hdr', careerUrl: "https://hdr.taleo.net/careersection/ex/jobsearch.ftl?lang=en", platform: 'taleo', platformIdentifier: "hdr.taleo.net|ex" },


  // ── Auto-discovered (2026-11-29; verified against the live board) ─────
  // ── jobvite ──
  { name: "LegalZoom", slug: 'legalzoom', careerUrl: "https://jobs.jobvite.com/legalzoom/jobs", platform: 'jobvite', platformIdentifier: "legalzoom" },
  { name: "Internet Brands", slug: 'internet-brands', careerUrl: "https://jobs.jobvite.com/internetbrands/jobs", platform: 'jobvite', platformIdentifier: "internetbrands" },
  { name: "Wedgewood", slug: 'wedgewood', careerUrl: "https://jobs.jobvite.com/wedgewood/jobs", platform: 'jobvite', platformIdentifier: "wedgewood" },
  { name: "Red Alpha", slug: 'red-alpha', careerUrl: "https://jobs.jobvite.com/redalpha/jobs", platform: 'jobvite', platformIdentifier: "redalpha" },
  { name: "Brinks Home", slug: 'brinks-home', careerUrl: "https://jobs.jobvite.com/brinkshome/jobs", platform: 'jobvite', platformIdentifier: "brinkshome" },
  { name: "Laserfiche", slug: 'laserfiche', careerUrl: "https://jobs.jobvite.com/laserfiche/jobs", platform: 'jobvite', platformIdentifier: "laserfiche" },
  { name: "Blackboard", slug: 'blackboard', careerUrl: "https://jobs.jobvite.com/blackboard/jobs", platform: 'jobvite', platformIdentifier: "blackboard" },
  { name: "ActioNet", slug: 'actionet', careerUrl: "https://jobs.jobvite.com/actionet/jobs", platform: 'jobvite', platformIdentifier: "actionet" },
  { name: "Xcelerate Solutions", slug: 'xcelerate-solutions', careerUrl: "https://jobs.jobvite.com/xceleratesolutions/jobs", platform: 'jobvite', platformIdentifier: "xceleratesolutions" },
  { name: "Varonis", slug: 'varonis', careerUrl: "https://jobs.jobvite.com/varonis/jobs", platform: 'jobvite', platformIdentifier: "varonis" },
  { name: "EvergreenHealth", slug: 'evergreenhealth', careerUrl: "https://jobs.jobvite.com/evergreenhealth/jobs", platform: 'jobvite', platformIdentifier: "evergreenhealth" },
  // ── bamboohr ──
  { name: "PortX", slug: 'portx', careerUrl: "https://portx.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "portx" },
  { name: "Pulsara", slug: 'pulsara', careerUrl: "https://pulsara.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "pulsara" },
  { name: "Jorie AI", slug: 'jorie-ai', careerUrl: "https://jorieai.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "jorieai" },
  { name: "Q-Free", slug: 'q-free', careerUrl: "https://qfree.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "qfree" },
  { name: "LemonEdge", slug: 'lemonedge', careerUrl: "https://lemonedge.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "lemonedge" },
  { name: "Strongbridge", slug: 'strongbridge', careerUrl: "https://strongbridge.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "strongbridge" },
  { name: "Overwatch Imaging", slug: 'overwatch-imaging', careerUrl: "https://overwatchimaging.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "overwatchimaging" },
  { name: "Benchmark Gensuite®", slug: 'benchmark-gensuite', careerUrl: "https://benchmarkgensuite.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "benchmarkgensuite" },
  { name: "Knightscope", slug: 'knightscope', careerUrl: "https://knightscope.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "knightscope" },
  { name: "ScalePad", slug: 'scalepad', careerUrl: "https://scalepad.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "scalepad" },
  { name: "SUNAYU", slug: 'sunayu', careerUrl: "https://sunayu.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "sunayu" },
  { name: "Solace", slug: 'solace', careerUrl: "https://solace.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "solace" },
  { name: "BillingPlatform", slug: 'billingplatform', careerUrl: "https://billingplatform.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "billingplatform" },
  { name: "Medallion Bank", slug: 'medallion-bank', careerUrl: "https://medallionbank.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "medallionbank" },
  { name: "ELYON International", slug: 'elyon-international', careerUrl: "https://elyoninternational.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "elyoninternational" },
  { name: "IntellectEU", slug: 'intellecteu', careerUrl: "https://intellecteu.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "intellecteu" },
  { name: "EBQ", slug: 'ebq', careerUrl: "https://ebq.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "ebq" },
  { name: "Uneekor", slug: 'uneekor', careerUrl: "https://uneekor.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "uneekor" },
  { name: "Bluprintx", slug: 'bluprintx', careerUrl: "https://bluprintx.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "bluprintx" },
  { name: "NiyamIT", slug: 'niyamit', careerUrl: "https://niyamit.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "niyamit" },
  { name: "Bomb Party", slug: 'bomb-party', careerUrl: "https://bombparty.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "bombparty" },
  { name: "Carlsmed", slug: 'carlsmed', careerUrl: "https://carlsmed.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "carlsmed" },
  { name: "Birchmere Group", slug: 'birchmere-group', careerUrl: "https://birchmeregroup.bamboohr.com/careers", platform: 'bamboohr', platformIdentifier: "birchmeregroup" },


  // ── Auto-discovered (2026-11-29; verified against the live board) ─────
  // ── workday ──
  { name: "Meijer", slug: 'meijer', careerUrl: "https://jobs.meijer.com", platform: 'workday', platformIdentifier: "meijer|wd5|Meijer_Stores_Hourly" },
  { name: "Hy-Vee", slug: 'hy-vee', careerUrl: "https://www.hy-vee.com/careers", platform: 'workday', platformIdentifier: "hyvee|wd1|HyVeeCareers" },
  { name: "Carter's", slug: 'carter-s', careerUrl: "https://www.carters.com/careers", platform: 'workday', platformIdentifier: "carters|wd1|CartersCareers" },
  { name: "Avis Budget Group", slug: 'avis-budget-group', careerUrl: "https://www.avisbudgetgroup.jobs", platform: 'workday', platformIdentifier: "avisbudget|wd1|ABG_Careers" },
  { name: "Wawa", slug: 'wawa', careerUrl: "https://www.wawa.com/careers", platform: 'workday', platformIdentifier: "wawa|wd1|careers" },
  { name: "Conagra Brands", slug: 'conagra-brands', careerUrl: "https://careers.conagrabrands.com", platform: 'workday', platformIdentifier: "conagrabrands|wd1|Careers_US" },
  // ── eightfold ──
  { name: "Estee Lauder", slug: 'estee-lauder', careerUrl: "https://careers.elcompanies.com", platform: 'eightfold', platformIdentifier: "careers.elcompanies.com|elcompanies.com" },
  // ── oracle-orc ──
  { name: "Hormel Foods", slug: 'hormel-foods', careerUrl: "https://www.hormelfoods.com/careers", platform: 'oracle-orc', platformIdentifier: "ekkh.fa.us2.oraclecloud.com|CX_2002" },
  { name: "Hertz", slug: 'hertz', careerUrl: "https://www.hertz.jobs", platform: 'oracle-orc', platformIdentifier: "fa-evlf-saasfaprod1.fa.ocs.oraclecloud.com|CX_1" },
  // ── phenom ──
  { name: "Texas Roadhouse", slug: 'texas-roadhouse', careerUrl: "https://careers.texasroadhouse.com", platform: 'phenom', platformIdentifier: "careers.becomearoadie.com" },
  { name: "Panera Bread", slug: 'panera-bread', careerUrl: "https://jobs.panerabread.com", platform: 'phenom', platformIdentifier: "careers.panerabread.com" },
  { name: "Conduent", slug: 'conduent', careerUrl: "https://careers.conduent.com", platform: 'phenom', platformIdentifier: "careers.conduent.com" },
  { name: "Bose", slug: 'bose', careerUrl: "https://jobs.bose.com", platform: 'phenom', platformIdentifier: "careers.bose.com" },
  // ── successfactors ──
  { name: "Under Armour", slug: 'under-armour', careerUrl: "https://careers.underarmour.com", platform: 'successfactors', platformIdentifier: "careers.underarmour.com" },
  { name: "Tractor Supply", slug: 'tractor-supply', careerUrl: "https://www.tractorsupply.careers", platform: 'successfactors', platformIdentifier: "www.tractorsupply.careers" },
  { name: "The Hershey Company", slug: 'the-hershey-company', careerUrl: "https://careers.thehersheycompany.com", platform: 'successfactors', platformIdentifier: "careers.thehersheycompany.com" },
  { name: "Colgate-Palmolive", slug: 'colgate-palmolive', careerUrl: "https://jobs.colgate.com", platform: 'successfactors', platformIdentifier: "jobs.colgate.com" },
  { name: "Amtrak", slug: 'amtrak', careerUrl: "https://careers.amtrak.com", platform: 'successfactors', platformIdentifier: "careers.amtrak.com" },
  // ── radancy ──
  { name: "Chipotle", slug: 'chipotle', careerUrl: "https://jobs.chipotle.com", platform: 'radancy', platformIdentifier: "jobs.chipotle.com" },
  // ── icims-jra ──
  { name: "H-E-B", slug: 'h-e-b', careerUrl: "https://careers.heb.com", platform: 'icims-jra', platformIdentifier: "careers.heb.com" },
  { name: "REI", slug: 'rei', careerUrl: "https://www.rei.jobs", platform: 'icims-jra', platformIdentifier: "www.rei.jobs" },
  { name: "PetSmart", slug: 'petsmart', careerUrl: "https://careers.petsmart.com", platform: 'icims-jra', platformIdentifier: "careers.petsmart.com" },
  // ── ukg ──
  { name: "Culver's", slug: 'culver-s', careerUrl: "https://www.culvers.com/careers", platform: 'ukg', platformIdentifier: "recruiting2.ultipro.com|CUL1004CULFS|e532cf53-c07c-4c3b-ba54-03feb99aa4f3" },


  // ── Auto-discovered (2026-12-03; verified against the live board) ─────
  // ── greenhouse ──
  { name: "Octane Lending", slug: 'octane-lending', careerUrl: "https://octane.co/careers", platform: 'greenhouse', platformIdentifier: "octanelending" },
  { name: "Bluevine", slug: 'bluevine', careerUrl: "https://www.bluevine.com/careers", platform: 'greenhouse', platformIdentifier: "bluevineus" },
  // ── ashby ──
  { name: "Monarch Money", slug: 'monarch-money', careerUrl: "https://www.monarchmoney.com/careers", platform: 'ashby', platformIdentifier: "monarchmoney" },
  // ── workday ──
  { name: "Ally Financial", slug: 'ally-financial', careerUrl: "https://www.ally.com/about/careers", platform: 'workday', platformIdentifier: "ally|wd1|Ally" },
  { name: "Frost Bank", slug: 'frost-bank', careerUrl: "https://www.frostbank.com/careers", platform: 'workday', platformIdentifier: "frostbank|wd5|external" },
  { name: "Western Alliance Bank", slug: 'western-alliance-bank', careerUrl: "https://www.westernalliancebancorporation.com/careers", platform: 'workday', platformIdentifier: "westernalliancebank|wd5|WAB" },
  { name: "Ameriprise Financial", slug: 'ameriprise-financial', careerUrl: "https://www.ameriprise.com/careers", platform: 'workday', platformIdentifier: "ameriprise|wd5|Ameriprise" },
  { name: "Nelnet", slug: 'nelnet', careerUrl: "https://www.nelnetinc.com/careers", platform: 'workday', platformIdentifier: "nelnet|wd1|MyNelnet" },
  { name: "OneMain Financial", slug: 'onemain-financial', careerUrl: "https://www.onemainfinancial.com/careers", platform: 'workday', platformIdentifier: "myhrhome|wd1|OneMainCareers" },
  { name: "Genworth", slug: 'genworth', careerUrl: "https://www.genworth.com/careers", platform: 'workday', platformIdentifier: "gnw|wd1|GNW" },
  // ── eightfold ──
  { name: "Millennium Management", slug: 'millennium-management', careerUrl: "https://www.mlp.com/careers", platform: 'eightfold', platformIdentifier: "mlp.eightfold.ai|mlp.com" },
  // ── oracle-orc ──
  { name: "Lazard", slug: 'lazard', careerUrl: "https://www.lazard.com/careers", platform: 'oracle-orc', platformIdentifier: "icbpjb.fa.ocs.oraclecloud.com|LazardProfessionalCareers" },
  { name: "Citizens Financial Group", slug: 'citizens-financial-group', careerUrl: "https://jobs.citizensbank.com", platform: 'oracle-orc', platformIdentifier: "hcgn.fa.us2.oraclecloud.com|CX_1" },
  { name: "BNY", slug: 'bny', careerUrl: "https://www.bny.com/corporate/global/en/careers.html", platform: 'oracle-orc', platformIdentifier: "eofe.fa.us2.oraclecloud.com|BNY-Careers" },
  { name: "Navy Federal Credit Union", slug: 'navy-federal-credit-union', careerUrl: "https://www.navyfederal.org/about/careers.html", platform: 'oracle-orc', platformIdentifier: "fa-etbx-saasfaprod1.fa.ocs.oraclecloud.com|CX_1001" },
  { name: "First Horizon", slug: 'first-horizon', careerUrl: "https://www.firsthorizon.com/First-Horizon-Corporation/Careers", platform: 'oracle-orc', platformIdentifier: "ibpwjb.fa.ocs.oraclecloud.com|CX_1" },
  { name: "Chubb", slug: 'chubb', careerUrl: "https://www.chubb.com/us-en/about-chubb/careers.html", platform: 'oracle-orc', platformIdentifier: "fa-ewgu-saasfaprod1.fa.ocs.oraclecloud.com|CX_2001" },
  // ── phenom ──
  { name: "Synovus", slug: 'synovus', careerUrl: "https://www.synovus.com/about-us/careers", platform: 'phenom', platformIdentifier: "careers.synovus.com" },
  { name: "RBC", slug: 'rbc', careerUrl: "https://jobs.rbc.com", platform: 'phenom', platformIdentifier: "jobs.rbc.com" },
  { name: "Freddie Mac", slug: 'freddie-mac', careerUrl: "https://careers.freddiemac.com", platform: 'phenom', platformIdentifier: "careers.freddiemac.com" },
  // ── successfactors ──
  { name: "Aflac", slug: 'aflac', careerUrl: "https://careers.aflac.com", platform: 'successfactors', platformIdentifier: "careers.aflac.com" },
  // ── radancy ──
  { name: "Jack Henry", slug: 'jack-henry', careerUrl: "https://careers.jackhenry.com", platform: 'radancy', platformIdentifier: "careers.jackhenry.com" },
  // ── icims-jra ──
  { name: "First Citizens Bank", slug: 'first-citizens-bank', careerUrl: "https://jobs.firstcitizens.com", platform: 'icims-jra', platformIdentifier: "jobs.firstcitizens.com" },
  // ── taleo ──
  { name: "Equitable", slug: 'equitable', careerUrl: "https://equitable.com/about-us/careers", platform: 'taleo', platformIdentifier: "equitable.taleo.net|eqh_1" },


  // ── Auto-discovered (2026-12-30; verified against the live board) ─────
  // ── oracle-orc ──
  { name: "Northwell Health", slug: 'northwell-health', careerUrl: "https://jobs.northwell.edu/", platform: 'oracle-orc', platformIdentifier: "eppr.fa.us2.oraclecloud.com|CX_2" },
  { name: "Tenet Healthcare", slug: 'tenet-healthcare', careerUrl: "https://jobs.tenethealth.com/", platform: 'oracle-orc', platformIdentifier: "eodr.fa.us2.oraclecloud.com|CX_1001" },
  { name: "Providence", slug: 'providence', careerUrl: "https://providence.jobs/", platform: 'oracle-orc', platformIdentifier: "evac.fa.us2.oraclecloud.com|CX_1" },
  { name: "Waste Management", slug: 'waste-management', careerUrl: "https://careers.wm.com/", platform: 'oracle-orc', platformIdentifier: "emcm.fa.us2.oraclecloud.com|CX_1011" },
  { name: "AutoZone", slug: 'autozone', careerUrl: "https://careers.autozone.com/", platform: 'oracle-orc', platformIdentifier: "egud.fa.us2.oraclecloud.com|CX_1" },
  { name: "Dollar General", slug: 'dollar-general', careerUrl: "https://careers.dollargeneral.com/", platform: 'oracle-orc', platformIdentifier: "ibxwjb.fa.ocs.oraclecloud.com|CX_1" },
  // ── phenom ──
  { name: "Sutter Health", slug: 'sutter-health', careerUrl: "https://jobs.sutterhealth.org/", platform: 'phenom', platformIdentifier: "jobs.sutterhealth.org" },
  { name: "Baylor Scott & White Health", slug: 'baylor-scott-white-health', careerUrl: "https://jobs.bswhealth.com/", platform: 'phenom', platformIdentifier: "jobs.bswhealth.com" },
  // ── successfactors ──
  { name: "Wyndham Hotels & Resorts", slug: 'wyndham-hotels-resorts', careerUrl: "https://careers.wyndhamhotels.com/", platform: 'successfactors', platformIdentifier: "careers.wyndhamhotels.com" },
  { name: "Cintas", slug: 'cintas', careerUrl: "https://careers.cintas.com/", platform: 'successfactors', platformIdentifier: "careers.cintas.com" },
  { name: "XPO", slug: 'xpo', careerUrl: "https://jobs.xpo.com/", platform: 'successfactors', platformIdentifier: "jobs.xpo.com" },
  // ── radancy ──
  { name: "CommonSpirit Health", slug: 'commonspirit-health', careerUrl: "https://www.commonspirit.careers/", platform: 'radancy', platformIdentifier: "www.commonspirit.careers" },
  { name: "Walgreens", slug: 'walgreens', careerUrl: "https://jobs.walgreens.com/", platform: 'radancy', platformIdentifier: "jobs.walgreens.com" },

  // Job-board sources (2026-07-17) — cross-company boards; each returns direct apply
  // links with the real hiring company as companyName. Batch scripts show these as
  // "{Employer} (via {Board})". Indeed/ZipRecruiter/Glassdoor/Monster/CareerBuilder
  // are bot-walled (HTTP 403) and cannot be added.
  { name: 'LinkedIn', slug: 'linkedin', careerUrl: 'https://www.linkedin.com/jobs', platform: 'linkedin' },
  { name: 'SimplyHired', slug: 'simplyhired', careerUrl: 'https://www.simplyhired.com', platform: 'simplyhired' },
  { name: 'BuiltIn.com', slug: 'builtin-jobs', careerUrl: 'https://builtin.com/jobs', platform: 'builtin' },
  { name: 'RemoteOK', slug: 'remoteok', careerUrl: 'https://remoteok.com', platform: 'remoteok' },
  { name: 'Remotive', slug: 'remotive', careerUrl: 'https://remotive.com', platform: 'remotive' },
  { name: 'We Work Remotely', slug: 'weworkremotely', careerUrl: 'https://weworkremotely.com', platform: 'weworkremotely' },
  // Added 2026-11-09 — public JSON APIs, dated, keyword-searchable. Hiring Cafe (Cloudflare
  // challenge) and Welcome to the Jungle (CloudFront block; search only via its private
  // Algolia key) were evaluated the same day and cannot be added. Dice excluded by preference.
  { name: 'Workable Jobs', slug: 'workable-jobs', careerUrl: 'https://jobs.workable.com', platform: 'workable-jobs' },
  { name: 'Himalayas', slug: 'himalayas', careerUrl: 'https://himalayas.app/jobs', platform: 'himalayas' },
  { name: 'Jobicy', slug: 'jobicy', careerUrl: 'https://jobicy.com', platform: 'jobicy' },
];

class CompanyRegistry {
  private companies = new Map<string, CompanyConfig>();

  constructor(initial: CompanyConfig[]) {
    for (const cfg of initial) this.companies.set(cfg.slug, cfg);
  }

  list(): CompanyConfig[] {
    return Array.from(this.companies.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  get(nameOrSlug: string): CompanyConfig | undefined {
    const slug = this.normalizeSlug(nameOrSlug);
    if (this.companies.has(slug)) return this.companies.get(slug);
    const lower = nameOrSlug.toLowerCase();
    for (const cfg of this.companies.values()) {
      if (cfg.name.toLowerCase() === lower) return cfg;
    }
    return undefined;
  }

  add(config: CompanyConfig): void {
    this.companies.set(config.slug, config);
    logger.info(`Registered company: ${config.name} (${config.platform})`);
  }

  createScraper(config: CompanyConfig): BaseScraper {
    switch (config.platform) {
      case 'greenhouse':
        return new GreenhouseScraper(config);
      case 'lever':
        return new LeverScraper(config);
      case 'ashby':
        return new AshbyScraper(config);
      case 'smartrecruiters':
        return new SmartRecruitersScraper(config);
      case 'workday':
        return new WorkdayScraper(config);
      case 'oracle-orc':
        return new OracleOrcScraper(config);
      case 'icims':
        return new IcimsScraper(config);
      case 'icims-jra':
        return new IcimsJraScraper(config);
      case 'phenom':
        return new PhenomScraper(config);
      case 'successfactors':
        return new SuccessFactorsScraper(config);
      case 'workable':
        return new WorkableScraper(config);
      case 'ukg':
        return new UkgScraper(config);
      case 'jobvite':
        return new JobviteScraper(config);
      case 'bamboohr':
        return new BambooHrScraper(config);
      case 'adp':
        return new AdpScraper(config);
      case 'taleo':
        return new TaleoScraper(config);
      case 'avature':
        return new AvatureScraper(config);
      case 'radancy':
        return new RadancyScraper(config);
      case 'eightfold':
        return new EightfoldScraper(config);
      case 'rippling':
        return new RipplingScraper(config);
      case 'aurora':
        return new AuroraScraper(config);
      case 'custom':
        return new CustomPuppeteerScraper(config);
      case 'amazon':
        return new AmazonScraper(config);
      case 'apple':
        return new AppleScraper(config);
      case 'tesla':
        return new TeslaScraper(config);
      case 'mckinsey':
        return new McKinseyScraper(config);
      case 'linkedin':
        return new LinkedInScraper(config);
      case 'simplyhired':
        return new SimplyHiredScraper(config);
      case 'builtin':
        return new BuiltInScraper(config);
      case 'remoteok':
        return new RemoteOKScraper(config);
      case 'remotive':
        return new RemotiveScraper(config);
      case 'weworkremotely':
        return new WeWorkRemotelyScraper(config);
      case 'workable-jobs':
        return new WorkableJobsScraper(config);
      case 'himalayas':
        return new HimalayasScraper(config);
      case 'jobicy':
        return new JobicyScraper(config);
      default:
        throw new Error(`Unsupported platform: ${config.platform}`);
    }
  }

  normalizeSlug(input: string): string {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

export const companyRegistry = new CompanyRegistry(PRECONFIGURED);
