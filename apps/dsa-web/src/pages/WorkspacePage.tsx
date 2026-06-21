import { useEffect } from 'react';
import { useWorkspaceStore } from '../stores/workspaceStore';
import ChatPage from './ChatPage';

const Card = ({ children, className }: { children: React.ReactNode, className?: string }) => <div className={className}>{children}</div>;

export function WorkspacePage() {
    const { journal, framework, fetchJournal, updateJournal, generateAISummary, fetchFramework, updateFramework, isLoading } = useWorkspaceStore();
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        fetchJournal(today);
        fetchFramework();
    }, [today, fetchJournal, fetchFramework]);

    const handleSaveJournal = async () => {
        await updateJournal(today, journal);
    };

    const handleSaveFramework = async () => {
        await updateFramework(framework.content);
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
            <div className="w-2/3 h-full overflow-y-auto p-4 flex flex-col gap-4">
                <h1 className="text-2xl font-bold dark:text-white">AI 交易复盘工作台</h1>

                <div className="flex gap-4">
                    <Card className="flex-1 p-4 shadow-sm border border-gray-200 dark:border-gray-800">
                        <h2 className="text-lg font-semibold mb-2 dark:text-white">大盘水位与宏观市场</h2>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            (这里可嵌入宏观/大盘组件的数据或快照)
                        </div>
                    </Card>
                    <Card className="flex-1 p-4 shadow-sm border border-gray-200 dark:border-gray-800">
                        <h2 className="text-lg font-semibold mb-2 dark:text-white">持仓跟踪与动态诊断</h2>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            (这里可嵌入 PortfolioPage 组件)
                        </div>
                    </Card>
                </div>

                <Card className="p-4 shadow-sm border border-gray-200 dark:border-gray-800">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold dark:text-white">结构化日历复盘 ({today})</h2>
                        <div className="space-x-2">
                            <button onClick={handleSaveJournal} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600" disabled={isLoading}>保存复盘</button>
                            <button onClick={() => generateAISummary(today)} className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600" disabled={isLoading}>AI 一键提炼</button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">盘面扫描 (主线与异常)</label>
                            <textarea
                                className="w-full border rounded p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                rows={2}
                                value={journal.market_scan || ''}
                                onChange={(e) => useWorkspaceStore.setState({ journal: { ...journal, market_scan: e.target.value } })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">框架校准 (今日操作是否守纪律)</label>
                            <textarea
                                className="w-full border rounded p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                rows={2}
                                value={journal.framework_check || ''}
                                onChange={(e) => useWorkspaceStore.setState({ journal: { ...journal, framework_check: e.target.value } })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">情绪监控 (是否 FOMO、上头)</label>
                            <textarea
                                className="w-full border rounded p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                rows={2}
                                value={journal.emotion_monitor || ''}
                                onChange={(e) => useWorkspaceStore.setState({ journal: { ...journal, emotion_monitor: e.target.value } })}
                            />
                        </div>
                    </div>

                    {(journal.ai_lessons || journal.ai_plan) && (
                        <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded">
                            <h3 className="font-semibold text-purple-800 dark:text-purple-300 mb-2">AI 教练点评</h3>
                            {journal.ai_lessons && <div className="mb-2 text-sm dark:text-gray-300"><strong>核心教训：</strong>{journal.ai_lessons}</div>}
                            {journal.ai_plan && <div className="text-sm dark:text-gray-300"><strong>明日推演：</strong>{journal.ai_plan}</div>}
                        </div>
                    )}
                </Card>

                <Card className="p-4 shadow-sm border border-gray-200 dark:border-gray-800">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold dark:text-white">核心交易框架 (Dynamic Framework)</h2>
                        <button onClick={handleSaveFramework} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600" disabled={isLoading}>保存框架</button>
                    </div>
                    <textarea
                        className="w-full border rounded p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                        rows={6}
                        placeholder="记录你的选股标准、风控红线..."
                        value={framework.content}
                        onChange={(e) => useWorkspaceStore.setState({ framework: { content: e.target.value } })}
                    />
                </Card>
            </div>

            <div className="w-1/3 h-full border-l border-gray-200 dark:border-gray-800 flex flex-col relative">
                <div className="absolute inset-0">
                    <ChatPage />
                </div>
            </div>
        </div>
    );
}
