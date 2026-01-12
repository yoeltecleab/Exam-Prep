import { Volume2, VolumeX, Zap, ZapOff, Settings as SettingsIcon, X, Shuffle, Database } from 'lucide-react';

export default function Settings({ settings, shuffleSettings, dataSource, availableDataSources, onSettingsChange, onShuffleChange, onDataSourceChange, onClose }) {
    const toggleSetting = (key) => {
        onSettingsChange({
            ...settings,
            [key]: !settings[key]
        });
    };

    const toggleShuffle = (key) => {
        onShuffleChange({
            ...shuffleSettings,
            [key]: !shuffleSettings[key]
        });
    };

    const generalSettings = [
        {
            key: 'soundEnabled',
            label: 'Sound Effects',
            description: 'Play sounds for correct/incorrect answers',
            icon: settings.soundEnabled ? Volume2 : VolumeX,
            color: 'text-blue-500',
            value: settings.soundEnabled,
            onChange: () => toggleSetting('soundEnabled')
        },
        {
            key: 'autoAdvance',
            label: 'Auto Advance',
            description: 'Automatically move to next question after 5 seconds',
            icon: settings.autoAdvance ? Zap : ZapOff,
            color: 'text-purple-500',
            value: settings.autoAdvance,
            onChange: () => toggleSetting('autoAdvance')
        }
    ];

    const shuffleOptions = [
        {
            key: 'shuffleQuestions',
            label: 'Shuffle Questions',
            description: 'Randomize the order of questions',
            icon: Shuffle,
            color: 'text-orange-500',
            value: shuffleSettings.shuffleQuestions,
            onChange: () => toggleShuffle('shuffleQuestions')
        },
        {
            key: 'shuffleOptions',
            label: 'Shuffle Answer Options',
            description: 'Randomize the order of multiple choice options',
            icon: Shuffle,
            color: 'text-green-500',
            value: shuffleSettings.shuffleOptions,
            onChange: () => toggleShuffle('shuffleOptions')
        }
    ];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="glass-card rounded-3xl p-8 max-w-md w-full animate-fade-in shadow-2xl my-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                            <SettingsIcon className="text-primary" size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Settings</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={24} className="text-slate-400 hover:text-white" />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* General Settings */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">General</h3>
                        <div className="space-y-3">
                            {generalSettings.map((option) => {
                                const Icon = option.icon;
                                return (
                                    <button
                                        key={option.key}
                                        onClick={option.onChange}
                                        className="w-full p-4 rounded-xl bg-slate-800/40 border border-white/5 hover:border-white/10 transition-all flex items-start gap-4 text-left group"
                                    >
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                            option.value ? 'bg-primary/20' : 'bg-slate-700/50'
                                        } transition-all`}>
                                            <Icon className={option.color} size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-semibold text-white mb-1">{option.label}</div>
                                            <div className="text-sm text-slate-400">{option.description}</div>
                                        </div>
                                        <div className={`w-12 h-6 rounded-full transition-all ${
                                            option.value ? 'bg-primary' : 'bg-slate-600'
                                        } relative flex-shrink-0`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                                                option.value ? 'right-1' : 'left-1'
                                            }`} />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Data Source Selection */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Question Source</h3>
                        <div className="space-y-2">
                            {Object.entries(availableDataSources || {}).map(([key, source]) => (
                                <button
                                    key={key}
                                    onClick={() => onDataSourceChange(key)}
                                    className={`w-full p-4 rounded-xl border transition-all flex items-center gap-4 text-left group ${
                                        dataSource === key
                                            ? 'bg-primary/20 border-primary/50'
                                            : 'bg-slate-800/40 border-white/5 hover:border-white/10'
                                    }`}
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                                        dataSource === key ? 'bg-primary/30' : 'bg-slate-700/50'
                                    }`}>
                                        <Database className={dataSource === key ? 'text-primary' : 'text-slate-400'} size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <div className={`font-semibold mb-1 ${
                                            dataSource === key ? 'text-white' : 'text-slate-300'
                                        }`}>
                                            {source.name}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {source.data?.length || 0} questions available
                                        </div>
                                    </div>
                                    {dataSource === key && (
                                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                                                <path d="M5 13l4 4L19 7"></path>
                                            </svg>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-slate-500 mt-3 ml-1">
                            * Switching sources will reset your current progress
                        </p>
                    </div>

                    {/* Shuffle Settings */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Shuffle Options</h3>
                        <div className="space-y-3">
                            {shuffleOptions.map((option) => {
                                const Icon = option.icon;
                                return (
                                    <button
                                        key={option.key}
                                        onClick={option.onChange}
                                        className="w-full p-4 rounded-xl bg-slate-800/40 border border-white/5 hover:border-white/10 transition-all flex items-start gap-4 text-left group"
                                    >
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                            option.value ? 'bg-primary/20' : 'bg-slate-700/50'
                                        } transition-all`}>
                                            <Icon className={option.color} size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-semibold text-white mb-1">{option.label}</div>
                                            <div className="text-sm text-slate-400">{option.description}</div>
                                        </div>
                                        <div className={`w-12 h-6 rounded-full transition-all ${
                                            option.value ? 'bg-primary' : 'bg-slate-600'
                                        } relative flex-shrink-0`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                                                option.value ? 'right-1' : 'left-1'
                                            }`} />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        <p className="text-xs text-slate-500 mt-3 ml-1">
                            * Changes apply to new quizzes only
                        </p>
                    </div>
                </div>

                <button
                    onClick={onClose}
                    className="w-full mt-6 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all"
                >
                    Done
                </button>
            </div>
        </div>
    );
}

