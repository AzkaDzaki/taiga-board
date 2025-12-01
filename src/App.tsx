import { useState, useEffect } from 'react';
import ApiInputForm from './ApiInputForm';
import KanbanDashboard from './KanbanDashboard';
import { fetchAndParseEpics, fetchAndParseUserStories, fetchAndParseTasks, fetchAndParseIssues, parseCsv } from './utils';
import type { ApiUrls, Epic, UserStory, Task, Issue } from './types';
import './App.css';

// Sample data for testing
const sampleEpicsCsv = `id,ref,subject,description,owner,owner_full_name,assigned_to,assigned_to_full_name,status,epics_order,client_requirement,team_requirement,attachments,tags,watchers,voters,created_date,modified_date,related_user_stories
6566,3,2.2 AI - Platform Capability,,AzkaDzaki,Azka Dzaki Arrazzaq,,,To Do,1763008196354,False,False,0,ai,[],0,2025-10-27 06:18:58.700253+00:00,2025-11-26 06:48:32.615561+00:00,"patb#27,patb#53"
6620,8,1.1 Common - Product Solution Support,Support description,gede.doko,Gede Doko Harikusuma,,,To Do,0,False,False,0,,[],0,2025-11-13 04:26:30.824935+00:00,2025-11-26 06:49:51.575489+00:00,"patb#32,patb#37,patb#56,patb#57"
3112,14,2.1 KMS - Knowledge Management System,KMS system development,gede.doko,Gede Doko Harikusuma,,,In Progress,1,False,False,0,kms,[],0,2025-11-01 08:00:00+00:00,2025-11-28 10:00:00+00:00,"784,862,863,864,865,866,867"
3525,23,3.1 TGPT - TelkomGPT Platform,TelkomGPT platform development,gede.doko,Gede Doko Harikusuma,,,In Progress,2,False,False,0,tgpt,[],0,2025-11-01 08:00:00+00:00,2025-11-28 10:00:00+00:00,"998,999,1000,1001,1004,1005"
6635,36,3.6 Ops - Infrastructure,Infrastructure operations and maintenance,gede.doko,Gede Doko Harikusuma,,,To Do,3,False,False,0,infrastructure,[],0,2025-11-01 08:00:00+00:00,2025-11-28 10:00:00+00:00,"patb#30,patb#38"`;

const sampleUserStoriesCsv = `id,ref,subject,description,sprint_id,sprint,sprint_estimated_start,sprint_estimated_finish,owner,owner_full_name,assigned_to,assigned_to_full_name,assigned_users,assigned_users_full_name,status,is_closed,swimlane,back-points,design-points,front-points,product-owner-points,stakeholder-points,ux-points,total-points,backlog_order,sprint_order,kanban_order,created_date,modified_date,finish_date,client_requirement,team_requirement,attachments,generated_from_issue,generated_from_task,from_task_ref,external_reference,tasks,tags,watchers,voters,due_date,due_date_reason,epics
750740,27,Eksplorasi OpenRouter,Eksplorasi OpenRouter,,,,,gede.doko,Gede Doko Harikusuma,ug_506be635-b482-41fa-a8ba-1441e7cc96d0,Dhiaul ma'ruf,ug_506be635-b482-41fa-a8ba-1441e7cc96d0,Dhiaul ma'ruf,To Do,False,,,,,,,,,1763014110106026,1763014110106057,1763014110118310,2025-11-13 06:08:30.118313+00:00,2025-11-13 08:39:27.933157+00:00,,False,False,0,,,,,,,[3112],0,,,3
750741,28,Vibe Coding Session,"Mengajarkan devs cara pakai AI (unit test, prompt library). Ini adalah aktivitas mendorong adopsi.",,,,,gede.doko,Gede Doko Harikusuma,AzkaDzaki,Azka Dzaki Arrazzaq,AzkaDzaki,Azka Dzaki Arrazzaq,In Progress,False,,,,,,,,,1763014212768426,1763014212768446,8,2025-11-13 06:10:12.780616+00:00,2025-11-28 02:02:37.132686+00:00,,False,False,0,,,,"71,72,73,74",,"[3112, 3525]",0,,,16
750743,30,Eksplorasi Tencent Cloud Offering,"Cek cloud offering (compute, storage) & efisiensi.",,,,,gede.doko,Gede Doko Harikusuma,63227de6978dae24dc070791,wildan af,"63227de6978dae24dc070791,ug_0c05b5ed-c15d-413a-95a1-eac7148a96f6","wildan af,Beno Ramadhan",To Do,False,,,,,,,,,1763014329964893,1763014329964912,1763014329981481,2025-11-13 06:12:09.981486+00:00,2025-11-14 02:41:10.564118+00:00,,False,False,0,,,,,,"[3112, 3525]",0,,,23
750744,31,Standar Arsitektur Infra untuk Solution Delivery,Memformalkan draft arsitektur DDP v1.,,,,,gede.doko,Gede Doko Harikusuma,gede.doko,Gede Doko Harikusuma,gede.doko,Gede Doko Harikusuma,In Progress,False,,,,,,,,,1763014400295639,1763014400295658,1,2025-11-13 06:13:20.308368+00:00,2025-12-01 02:57:29.042241+00:00,,False,False,0,,,,"117,119,120,121,122,123,124,125,126,127,128,129,130",,"[3112]",0,,,9
750745,32,Satu Data Digital,"Resource accounting, cost monitoring, best practice.",,,,,gede.doko,Gede Doko Harikusuma,yuslanabubakar,Muhammad Yuslan Abu Bakar,yuslanabubakar,Muhammad Yuslan Abu Bakar,To Do,False,,,,,,,,,1763014454167738,1763014454167758,1763014454185714,2025-11-13 06:14:14.185719+00:00,2025-11-13 08:28:11.693609+00:00,,False,False,0,,,,,,"[3112, 3525]",0,,,8
750761,37,Klarifikasi Kebutuhan Lisensi DIS (BSP),"Contoh paling simpel:\n- kenapa VM? apakah playcourt sama sekali gak mau support kebutuhan VM untuk dev? apakah bisa pake big engine?\n- kenapa harus beli claude? jika scopenya untuk development, harusnya bisa pake gpt-5 dari azure",,,,,gede.doko,Gede Doko Harikusuma,63227de6978dae24dc070791,wildan af,63227de6978dae24dc070791,wildan af,Done,True,,,,,,,,,1763017933746257,1763017933746277,1763446868521020,2025-11-13 07:12:13.758751+00:00,2025-11-18 06:21:25.024321+00:00,2025-11-18 06:21:08.539182+00:00,True,True,0,,,,,,"[1399, 3112, 3525]",0,,,8
750843,38,Penyiapan script IAC deploy llm engine on cloud,,,,,,ug_0c05b5ed-c15d-413a-95a1-eac7148a96f6,Beno Ramadhan,ug_0c05b5ed-c15d-413a-95a1-eac7148a96f6,Beno Ramadhan,ug_0c05b5ed-c15d-413a-95a1-eac7148a96f6,Beno Ramadhan,In Progress,False,,,,,,,,,1763088200353437,1763088200353463,2,2025-11-14 02:43:20.369046+00:00,2025-11-14 02:46:37.850996+00:00,,False,False,0,,,,,,"[]",0,,,23
751278,43,AI Capability Development & Improvement,,,,,,BayuPriyanta,Bayu Priyanta,BayuPriyanta,Bayu Priyanta,"63db74b7491b20ef64b92926,BayuPriyanta,ug_25959e85-352d-4ec2-b018-461193f9a102,ug_506be635-b482-41fa-a8ba-1441e7cc96d0","Muhammad Abdul Jabbar,Bayu Priyanta,Muhammad Aditya Rayhan,Dhiaul ma'ruf",In Progress,True,,,,,,,,,1763691768169815,1763691768169818,4,2025-11-21 02:22:48.169823+00:00,2025-11-21 02:42:53.569372+00:00,2025-11-28 06:47:51.999540+00:00,False,False,0,,,,"44,45,76,77,84",,"[3112, 3524]",0,,,16
751651,54,Inisiasi Standardisasi Pengembangan AI via Flowise,"**Fajar Arief Nugraha:**\n\n*   inisiasi standarisasi pengembangan usecase AI -> progress flowise -> faldi, yuslan",,,,,gede.doko,Gede Doko Harikusuma,ug_730e6026-991b-4300-845f-e35c1e7fdc15,Faldy Maulana,"ug_730e6026-991b-4300-845f-e35c1e7fdc15,yuslanabubakar","Faldy Maulana,Muhammad Yuslan Abu Bakar",To Do,False,,,,,,,,,1764214136956295,1764214136956314,1764214136969375,2025-11-27 03:28:56.969380+00:00,2025-11-27 04:24:42.831984+00:00,,False,False,0,,,,"60,61,62,63,64,65,66,67,70,85,87,94,95,96,97,98,99,100,101,102,103","standard,ai,flowise","[3112]",0,,,17
751656,55,Perencanaan Migrasi LLM Wrapper ke LiteLLM,"**Fajar Arief Nugraha:**\n\n\\- plan update llm wrapper ke litellm -> dhiaul, beno",,,,,gede.doko,Gede Doko Harikusuma,ug_506be635-b482-41fa-a8ba-1441e7cc96d0,Dhiaul ma'ruf,"ug_0c05b5ed-c15d-413a-95a1-eac7148a96f6,ug_506be635-b482-41fa-a8ba-1441e7cc96d0","Beno Ramadhan,Dhiaul ma'ruf",To Do,True,,,,,,,,,1764214785566189,1764214785566209,1764214785578943,2025-11-27 03:39:45.578948+00:00,2025-11-27 03:48:08.364743+00:00,2025-11-28 02:51:28.138256+00:00,False,False,0,,,,,78,"llm,standard,migrasi,litellm","[3112]",0,,,17
751847,105,Agregasi RKAP Q1 2026 DDP - Section Infra Capacity Planning,"Menyusun Perencanaan Kapasitas Infra Produk DDP Q1 2026, sesuai arahan DEGM Digital Product",,,,,gede.doko,Gede Doko Harikusuma,gede.doko,Gede Doko Harikusuma,gede.doko,Gede Doko Harikusuma,Done,True,,,,,,,,,1764555441827095,1764555441827111,1764557761011132,2025-12-01 02:17:21.842944+00:00,2025-12-01 02:56:01.014171+00:00,2025-12-01 02:53:48.932664+00:00,False,False,5,,,,"107,110,111,112,113,114,115",,"[3112, 3525]",0,,,9`;

const sampleTasksCsv = `id,ref,subject,description,user_story,sprint_id,sprint,sprint_estimated_start,sprint_estimated_finish,owner,owner_full_name,assigned_to,assigned_to_full_name,status,is_iocaine,is_closed,us_order,taskboard_order,attachments,external_reference,tags,watchers,voters,created_date,modified_date,finished_date,due_date,due_date_reason,Training Activity,Activity Date,Start Time,Total Time Spent
647562,71,Usecase - Kilocode Midas: GPT-5,,28,,,,,AzkaDzaki,Azka Dzaki Arrazzaq,AzkaDzaki,Azka Dzaki Arrazzaq,To Do,False,False,1764295421705,1764295421705,0,,,[],0,2025-11-28 02:03:41.725578+00:00,2025-12-01 05:14:31.023709+00:00,,,,,,,
647563,72,Usecase - Kilocode: Grock Code Fast,,28,,,,,AzkaDzaki,Azka Dzaki Arrazzaq,AzkaDzaki,Azka Dzaki Arrazzaq,To Do,False,False,1764295511169,1764295511169,0,,,[],0,2025-11-28 02:05:11.189196+00:00,2025-12-01 05:14:38.334481+00:00,,,,,,,
647564,73,Usecase - Gemini Code Assist,,28,,,,,AzkaDzaki,Azka Dzaki Arrazzaq,AzkaDzaki,Azka Dzaki Arrazzaq,To Do,False,False,1764295535533,1764295535533,0,,,[],0,2025-11-28 02:05:35.549932+00:00,2025-12-01 05:14:40.941468+00:00,,,,,,,
647565,74,Usecase - Claude CLI,,28,,,,,AzkaDzaki,Azka Dzaki Arrazzaq,AzkaDzaki,Azka Dzaki Arrazzaq,To Do,False,False,1764295575815,1764295575815,0,,,[],0,2025-11-28 02:06:15.833394+00:00,2025-12-01 05:14:43.010040+00:00,,,,,,,
647057,60,Testing feature Flowise (local) – MCP Tools,Testing integration of a local MCP Tools using HTTP Transport Protocol with Flowise Component. All tool calls only can be utilized with tool agent,54,,,,,ug_730e6026-991b-4300-845f-e35c1e7fdc15,Faldy Maulana,ug_25959e85-352d-4ec2-b018-461193f9a102,Muhammad Aditya Rayhan,Done,False,True,1764225020778,1764225020778,3,,,[],0,2025-11-27 06:30:20.792913+00:00,2025-12-01 02:11:58.437747+00:00,2025-12-01 02:11:58.440534+00:00,,,,2025-11-24,08:00,480
647058,61,Testing feature Flowise (local) – RAG (Embedding & Retrieval),,54,,,,,ug_730e6026-991b-4300-845f-e35c1e7fdc15,Faldy Maulana,632be84c748d1bfcb857466a,Hafiz Yusuf Heraldi,Done,False,True,1764225041660,1764225041661,2,,,[355],0,2025-11-27 06:30:41.679738+00:00,2025-12-01 02:08:48.859138+00:00,2025-12-01 02:08:48.863250+00:00,,,,,,
643419,44,Develop new API Human Language to SQL,,43,,,,,BayuPriyanta,Bayu Priyanta,BayuPriyanta,Bayu Priyanta,Done,False,True,1763691859716,1763691859716,0,,,[],0,2025-11-21 02:24:19.735695+00:00,2025-11-21 02:24:23.178877+00:00,2025-11-21 02:24:21.503371+00:00,,,,2025-11-17,08:00,480
643422,45,Develop new API any CV Extractor,,43,,,,,BayuPriyanta,Bayu Priyanta,BayuPriyanta,Bayu Priyanta,Done,False,True,1763691902526,1763691902526,0,,,[],0,2025-11-21 02:25:02.544586+00:00,2025-11-21 02:25:08.031406+00:00,2025-11-21 02:25:04.980322+00:00,,,,2025-11-18,08:00,480`;

const sampleIssuesCsv = `id,ref,subject,description,sprint_id,sprint,sprint_estimated_start,sprint_estimated_finish,owner,owner_full_name,assigned_to,assigned_to_full_name,status,severity,priority,type,is_closed,attachments,external_reference,tags,watchers,voters,created_date,modified_date,finished_date,due_date,due_date_reason,Training_Activity,Activity_Date,Start_Time,Total_Time_Spent`;

function App() {
  const [reportData, setReportData] = useState<{
    epics: Epic[];
    userStories: UserStory[];
    tasks: Task[];
    issues: Issue[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Get API URLs from environment variables
  const envApiUrls: ApiUrls = {
    epics: import.meta.env.VITE_EPICS_API_URL || '',
    userStories: import.meta.env.VITE_USER_STORIES_API_URL || '',
    tasks: import.meta.env.VITE_TASKS_API_URL || '',
    issues: import.meta.env.VITE_ISSUES_API_URL || '',
  };

  // Check if all environment variables are set
  const hasValidEnvUrls = Object.values(envApiUrls).every(url => url && url.trim() !== '');

  useEffect(() => {
    // Auto-load data if environment variables are set
    const autoLoadData = async () => {
      if (hasValidEnvUrls) {
        await handleGenerateReport(envApiUrls);
      } else {
        setShowForm(true);
      }
    };
    autoLoadData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGenerateReport = async (urls: ApiUrls) => {
    setLoading(true);
    setError(null);
    try {
      const [epics, userStories, tasks, issues] = await Promise.all([
        fetchAndParseEpics(urls.epics),
        fetchAndParseUserStories(urls.userStories),
        fetchAndParseTasks(urls.tasks),
        fetchAndParseIssues(urls.issues),
      ]);
      
      const data = { epics, userStories, tasks, issues };
      setReportData(data);
      setShowForm(false);
    } catch (err) {
      setError('Failed to fetch or parse CSV data. Please check the API URLs.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSampleData = () => {
    const epics = parseCsv<Epic>(sampleEpicsCsv);
    const userStories = parseCsv<UserStory>(sampleUserStoriesCsv);
    const tasks = parseCsv<Task>(sampleTasksCsv);
    const issues = parseCsv<Issue>(sampleIssuesCsv);
    
    const data = { epics, userStories, tasks, issues };
    setReportData(data);
    setShowForm(false);
  };

  const handleShowManualInput = () => {
    setShowForm(true);
    setReportData(null);
    setError(null);
  };

  return (
    <div className="app">
      <header>
        <h1>Taiga Weekly Kanban Report Generator</h1>
      </header>
      <main>
        {loading && <p>Loading report data...</p>}
        {error && <p className="error">{error}</p>}
        
        {!reportData && !loading ? (
          <>
            {!hasValidEnvUrls && (
              <div className="env-notice">
                <p>No API URLs found in environment variables. Please configure them in the .env file or use manual input below.</p>
              </div>
            )}
            {(showForm || !hasValidEnvUrls) && (
              <>
                <ApiInputForm onGenerate={handleGenerateReport} />
                <button onClick={handleLoadSampleData} className="sample-btn">
                  Load Sample Data
                </button>
              </>
            )}
          </>
        ) : reportData ? (
          <>
            <div className="action-buttons">
              <button onClick={() => handleGenerateReport(envApiUrls)} className="refresh-btn">
                Refresh Data
              </button>
              <button onClick={handleShowManualInput} className="manual-input-btn">
                Manual Input
              </button>
              <button onClick={handleLoadSampleData} className="sample-btn">
                Load Sample Data
              </button>
            </div>
            <KanbanDashboard 
              epics={reportData.epics}
              userStories={reportData.userStories}
              tasks={reportData.tasks}
              issues={reportData.issues}
            />
          </>
        ) : null}
      </main>
    </div>
  );
}

export default App;
