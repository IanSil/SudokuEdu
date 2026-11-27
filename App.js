// App.js
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  SafeAreaView,
  useWindowDimensions,
  Switch,
  Animated,
  Easing,
  ScrollView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SudokuGraph } from './sudokuGraph';

const STORAGE_KEYS = {
  THEME: '@sudokuedu:dark_mode',
  TIMER_ENABLED: '@sudokuedu:show_timer',
  GRAPH_MODE: '@sudokuedu:graph_mode',
  COLOR_MODE: '@sudokuedu:color_mode',
  GAME: '@sudokuedu:saved_game',
};

const DIFFICULTIES = [
  {
    label: 'Fácil',
    holes: 30,
    lightBg: '#dcfce7',
    lightBorder: '#86efac',
    lightText: '#166534',
    darkBg: '#064e3b',
    darkBorder: '#059669',
    darkText: '#ecfdf5',
  },
  {
    label: 'Médio',
    holes: 42,
    lightBg: '#fef3c7',
    lightBorder: '#fcd34d',
    lightText: '#92400e',
    darkBg: '#78350f',
    darkBorder: '#d97706',
    darkText: '#fef3c7',
  },
  {
    label: 'Difícil',
    holes: 52,
    lightBg: '#fee2e2',
    lightBorder: '#fca5a5',
    lightText: '#991b1b',
    darkBg: '#7f1d1d',
    darkBorder: '#dc2626',
    darkText: '#fee2e2',
  },
];

const VERTEX_COLORS = {
  1: '#ef4444',
  2: '#f97316',
  3: '#eab308',
  4: '#22c55e',
  5: '#06b6d4',
  6: '#3b82f6',
  7: '#6366f1',
  8: '#a855f7',
  9: '#ec4899',
};

const LIGHT_THEME = {
  bg: '#f8fafc',
  cardBg: '#ffffff',
  cardBorder: '#e2e8f0',
  workspaceBg: '#f1f5f9',
  title: '#0f172a',
  subtitle: '#64748b',
  primaryBtn: '#2563eb',
  primaryBtnText: '#ffffff',
  secondaryBtn: '#0f172a',
  secondaryBtnText: '#ffffff',
  disabledBtn: '#e2e8f0',
  disabledBtnText: '#94a3b8',
  optionBg: '#f8fafc',
  optionBorder: '#cbd5e1',
  optionText: '#0f172a',
  subBtnBg: '#f1f5f9',
  subBtnText: '#334155',
  boardBg: '#ffffff',
  boardThickBorder: '#1e293b',
  boardThinBorder: '#cbd5e1',
  neighborBg: '#f1f5f9',
  sameNumberBg: '#dbeafe',
  selectedBg: '#bfdbfe',
  conflictBg: '#fee2e2',
  fixedText: '#0f172a',
  userText: '#2563eb',
  conflictText: '#dc2626',
  noteText: '#64748b',
  actionBg: '#e2e8f0',
  actionText: '#1e293b',
  numBtnBg: '#ffffff',
  numBtnBorder: '#cbd5e1',
  numBtnText: '#2563eb',
  victoryBg: '#dcfce7',
  victoryBorder: '#86efac',
  victoryTitle: '#166534',
  victorySub: '#15803d',
  victoryBtn: '#166534',
  edgeLine: '#94a3b8',
  neutralVertexBg: '#64748b',
  emptyVertexBg: '#94a3b8',
};

const DARK_THEME = {
  bg: '#090d16',
  cardBg: '#111827',
  cardBorder: '#1f2937',
  workspaceBg: '#0d1320',
  title: '#f8fafc',
  subtitle: '#94a3b8',
  primaryBtn: '#3b82f6',
  primaryBtnText: '#ffffff',
  secondaryBtn: '#1e293b',
  secondaryBtnText: '#f8fafc',
  disabledBtn: '#1f2937',
  disabledBtnText: '#4b5563',
  optionBg: '#1f2937',
  optionBorder: '#374151',
  optionText: '#f8fafc',
  subBtnBg: '#1f2937',
  subBtnText: '#cbd5e1',
  boardBg: '#111827',
  boardThickBorder: '#94a3b8',
  boardThinBorder: '#283548',
  neighborBg: '#1a2436',
  sameNumberBg: '#1e3a8a',
  selectedBg: '#2563eb',
  conflictBg: '#450a0a',
  fixedText: '#f8fafc',
  userText: '#60a5fa',
  conflictText: '#f87171',
  noteText: '#94a3b8',
  actionBg: '#1f2937',
  actionText: '#e2e8f0',
  numBtnBg: '#111827',
  numBtnBorder: '#334155',
  numBtnText: '#60a5fa',
  victoryBg: '#064e3b',
  victoryBorder: '#059669',
  victoryTitle: '#ecfdf5',
  victorySub: '#a7f3d0',
  victoryBtn: '#10b981',
  edgeLine: '#475569',
  neutralVertexBg: '#475569',
  emptyVertexBg: '#334155',
};

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function AnimatedButton({
  onPress,
  disabled,
  style,
  containerStyle,
  children,
  scaleTo = 0.96,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    scaleAnim.stopAnimation();
    Animated.timing(scaleAnim, {
      toValue: scaleTo,
      duration: 75,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    scaleAnim.stopAnimation();
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 160,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={({ pressed }) => [
        containerStyle,
        { opacity: disabled ? 0.5 : pressed ? 0.88 : 1 },
      ]}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

// Painel estrutural integrado ao tabuleiro e sem transbordamento
function GraphStructurePanel({
  width,
  boardHeight,
  isWideScreen,
  theme,
  colorMode,
  selectedGraphInfo,
  cells,
  onSelectVertex,
}) {
  const groups = [
    {
      label: 'Linha',
      ids: selectedGraphInfo
        ? selectedGraphInfo.rowNeighbors
        : Array(8).fill(null),
    },
    {
      label: 'Coluna',
      ids: selectedGraphInfo
        ? selectedGraphInfo.colNeighbors
        : Array(8).fill(null),
    },
    {
      label: 'Bloco 3×3',
      ids: selectedGraphInfo
        ? selectedGraphInfo.boxNeighbors
        : Array(4).fill(null),
    },
  ];

  let centralNodeBg = theme.emptyVertexBg;
  if (selectedGraphInfo) {
    if (selectedGraphInfo.value === 0) {
      centralNodeBg = theme.neutralVertexBg;
    } else if (colorMode) {
      centralNodeBg = VERTEX_COLORS[selectedGraphInfo.value];
    } else {
      centralNodeBg = theme.primaryBtn;
    }
  }

  const miniNodeSize = width < 315 ? 14 : 16;

  return (
    <View
      style={[
        styles.graphPanel,
        isWideScreen
          ? {
              width,
              minHeight: Math.min(boardHeight, 330),
              justifyContent: 'space-between',
              marginBottom: 0,
            }
          : {
              width,
              minHeight: 166,
            },
        {
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
        },
      ]}
    >
      <View style={styles.graphPanelHeader}>
        {selectedGraphInfo ? (
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.graphPanelTitle, { color: theme.title }]}
          >
            Vértice V{selectedGraphInfo.vertex} (L{selectedGraphInfo.row}, C
            {selectedGraphInfo.col}) • Grau 20
          </Text>
        ) : (
          <Text
            numberOfLines={2}
            style={[styles.graphPanelPrompt, { color: theme.subtitle }]}
          >
            Selecione uma casa no tabuleiro para inspecionar o vértice.
          </Text>
        )}
      </View>

      <View style={styles.subgraphDiagram}>
        <View style={styles.centralNodeCol}>
          <View
            style={[
              styles.centralVertexNode,
              {
                backgroundColor: centralNodeBg,
              },
            ]}
          >
            <Text style={[styles.centralVertexId, { color: '#ffffff' }]}>
              {selectedGraphInfo ? `V${selectedGraphInfo.vertex}` : 'V—'}
            </Text>
            <Text style={[styles.centralVertexVal, { color: '#f8fafc' }]}>
              {!selectedGraphInfo
                ? '—'
                : selectedGraphInfo.value !== 0
                ? `${selectedGraphInfo.value}`
                : 'Vazio'}
            </Text>
          </View>
        </View>

        <View style={styles.clustersCol}>
          {groups.map((group) => (
            <View key={group.label} style={styles.clusterRow}>
              <View
                style={[
                  styles.edgeBranch,
                  { backgroundColor: theme.edgeLine },
                ]}
              />
              <Text style={[styles.clusterLabel, { color: theme.subtitle }]}>
                {group.label}:
              </Text>
              <View style={styles.neighborNodesRow}>
                {group.ids.map((nId, idx) => {
                  const nVal = nId !== null ? cells[nId]?.value || 0 : 0;
                  const nodeBg =
                    nVal === 0
                      ? theme.optionBg
                      : colorMode
                      ? VERTEX_COLORS[nVal]
                      : theme.secondaryBtn;

                  return (
                    <Pressable
                      key={nId !== null ? nId : `${group.label}-${idx}`}
                      disabled={nId === null}
                      onPress={() => nId !== null && onSelectVertex(nId)}
                      style={[
                        styles.neighborMiniNode,
                        {
                          width: miniNodeSize,
                          height: miniNodeSize,
                          borderRadius: miniNodeSize / 2,
                          backgroundColor: nodeBg,
                          borderColor:
                            nVal === 0 ? theme.optionBorder : nodeBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.neighborMiniText,
                          {
                            fontSize: miniNodeSize <= 14 ? 8.5 : 9.5,
                            color: nVal === 0 ? theme.subtitle : '#ffffff',
                          },
                        ]}
                      >
                        {nVal !== 0 ? nVal : '·'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </View>

      <View
        style={[
          styles.summariesContainer,
          { borderTopColor: theme.cardBorder },
        ]}
      >
        <View style={styles.domainRow}>
          <Text style={[styles.domainLabel, { color: theme.subtitle }]}>
            Vizinhos (
            {selectedGraphInfo ? selectedGraphInfo.neighborValues.length : 0}):
          </Text>
          <View style={styles.domainChips}>
            {selectedGraphInfo &&
            selectedGraphInfo.neighborValues.length > 0 ? (
              selectedGraphInfo.neighborValues.map((num) => (
                <View
                  key={num}
                  style={[
                    styles.domainChip,
                    {
                      backgroundColor: colorMode
                        ? VERTEX_COLORS[num]
                        : theme.secondaryBtn,
                    },
                  ]}
                >
                  <Text style={[styles.domainChipText, { color: '#ffffff' }]}>
                    {num}
                  </Text>
                </View>
              ))
            ) : (
              <Text
                style={[styles.domainEmptyText, { color: theme.subtitle }]}
              >
                {selectedGraphInfo ? 'Nenhum' : '—'}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.domainRow}>
          <Text style={[styles.domainLabel, { color: theme.subtitle }]}>
            Livres (
            {selectedGraphInfo ? selectedGraphInfo.availableColors.length : 9}
            /9):
          </Text>
          <View style={styles.domainChips}>
            {selectedGraphInfo ? (
              selectedGraphInfo.availableColors.length > 0 ? (
                selectedGraphInfo.availableColors.map((num) => (
                  <View
                    key={num}
                    style={[
                      styles.domainChip,
                      {
                        backgroundColor: colorMode
                          ? VERTEX_COLORS[num]
                          : theme.optionBg,
                        borderColor: theme.optionBorder,
                        borderWidth: colorMode ? 0 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.domainChipText,
                        { color: colorMode ? '#ffffff' : theme.title },
                      ]}
                    >
                      {num}
                    </Text>
                  </View>
                ))
              ) : (
                <Text
                  style={[styles.domainEmptyText, { color: theme.subtitle }]}
                >
                  Nenhum
                </Text>
              )
            ) : (
              <Text
                style={[styles.domainEmptyText, { color: theme.subtitle }]}
              >
                —
              </Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

function AnimatedCell({
  cell,
  cellSize,
  cellBg,
  isLastCol,
  isThickRight,
  isLastRow,
  isThickBottom,
  theme,
  darkMode,
  isSelected,
  graphMode,
  colorMode,
  isGameCompleted,
  onPress,
  victoryAnim,
  shouldAnimate,
  animSeq,
}) {
  const popAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    popAnim.stopAnimation();

    if (shouldAnimate && cell.value !== 0) {
      popAnim.setValue(0.35);
      Animated.timing(popAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.back(2.1)),
        useNativeDriver: false,
      }).start();
    } else {
      popAnim.setValue(1);
    }
  }, [shouldAnimate, animSeq, cell.value, popAnim]);

  const forceLightTextOnSelected = darkMode && isSelected && !cell.hasConflict;
  const activeColorBadge =
    colorMode && cell.value !== 0 ? VERTEX_COLORS[cell.value] : null;

  return (
    <Pressable
      disabled={isGameCompleted}
      onPress={onPress}
      style={[
        styles.cell,
        {
          width: cellSize,
          height: '100%',
          backgroundColor: cellBg,
          borderRightWidth: isLastCol ? 0 : isThickRight ? 2.5 : 0.5,
          borderRightColor: isThickRight
            ? theme.boardThickBorder
            : theme.boardThinBorder,
          borderBottomWidth: isLastRow ? 0 : isThickBottom ? 2.5 : 0.5,
          borderBottomColor: isThickBottom
            ? theme.boardThickBorder
            : theme.boardThinBorder,
        },
      ]}
    >
      {graphMode && (
        <Text
          style={[
            styles.vertexIndexTag,
            {
              color: forceLightTextOnSelected ? '#e2e8f0' : theme.subtitle,
            },
          ]}
        >
          {cell.id}
        </Text>
      )}

      {cell.value !== 0 ? (
        <Animated.View style={{ transform: [{ scale: victoryAnim || 1 }] }}>
          <Animated.View
            style={[
              colorMode && styles.graphColorNode,
              colorMode && {
                width: cellSize * 0.66,
                height: cellSize * 0.66,
                borderRadius: (cellSize * 0.66) / 2,
                backgroundColor: cell.hasConflict
                  ? '#dc2626'
                  : activeColorBadge,
              },
              { transform: [{ scale: popAnim }] },
            ]}
          >
            <Text
              style={[
                styles.cellText,
                {
                  fontSize: colorMode ? cellSize * 0.44 : cellSize * 0.52,
                  color: colorMode
                    ? '#ffffff'
                    : cell.hasConflict
                    ? theme.conflictText
                    : forceLightTextOnSelected
                    ? '#ffffff'
                    : cell.fixed
                    ? theme.fixedText
                    : theme.userText,
                  fontWeight: cell.fixed ? '700' : '600',
                },
              ]}
            >
              {cell.value}
            </Text>
          </Animated.View>
        </Animated.View>
      ) : (
        <View style={styles.notesContainer}>
          {[0, 1, 2].map((noteRow) => (
            <View key={noteRow} style={styles.noteRow}>
              {[1, 2, 3].map((noteCol) => {
                const n = noteRow * 3 + noteCol;
                return (
                  <Text
                    key={n}
                    style={[
                      styles.noteText,
                      {
                        fontSize: Math.max(8, cellSize * 0.22),
                        color: forceLightTextOnSelected
                          ? '#e2e8f0'
                          : theme.noteText,
                      },
                    ]}
                  >
                    {cell.notes.includes(n) ? n : ' '}
                  </Text>
                );
              })}
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

export default function App() {
  const { width, height } = useWindowDimensions();

  const graph = useMemo(() => new SudokuGraph(), []);

  const [isStorageLoaded, setIsStorageLoaded] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [graphMode, setGraphMode] = useState(false);
  const [colorMode, setColorMode] = useState(false);
  const theme = darkMode ? DARK_THEME : LIGHT_THEME;

  // Navegação: 'main' | 'new' | 'confirm' | 'rules' | 'settings' | 'about'
  const [screen, setScreen] = useState('menu');
  const [menuStep, setMenuStep] = useState('main');
  const [pendingDifficulty, setPendingDifficulty] = useState(null);

  // Estado da partida
  const [cells, setCells] = useState([]);
  const [solution, setSolution] = useState([]);
  const [selectedVertex, setSelectedVertex] = useState(null);
  const [noteMode, setNoteMode] = useState(false);
  const [difficulty, setDifficulty] = useState(42);
  const [isGameCompleted, setIsGameCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [animTarget, setAnimTarget] = useState({ id: null, seq: 0 });

  // Define o título da aba no navegador
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'SudokuEdu';
    }
  }, []);

  const isWideScreen = width >= 820 && graphMode && !isGameCompleted;
  const sidePanelWidth = isWideScreen
    ? Math.min(320, Math.max(275, width * 0.3))
    : 0;

  const availableBoardHeight = isWideScreen
    ? height - 230
    : graphMode && !isGameCompleted
    ? height - 365
    : height - 210;

  const maxBoardWidth = isWideScreen
    ? Math.min(width - sidePanelWidth - 84, 440)
    : Math.min(width - 32, 440);

  const rawSize = Math.max(
    243,
    Math.min(maxBoardWidth, availableBoardHeight, 440)
  );
  const boardInnerSize = Math.floor(rawSize / 9) * 9;
  const boardOuterSize = boardInnerSize + 5;
  const cellSize = boardInnerSize / 9;

  // Animações de vitória
  const boardVictoryScale = useRef(new Animated.Value(1)).current;
  const victoryBannerAnim = useRef(new Animated.Value(0)).current;
  const cellVictoryAnims = useRef(
    Array.from({ length: 81 }, () => new Animated.Value(1))
  ).current;

  const triggerVictoryAnimation = () => {
    boardVictoryScale.setValue(1);
    victoryBannerAnim.setValue(0);
    cellVictoryAnims.forEach((anim) => anim.setValue(1));

    const waveAnimations = cellVictoryAnims.map((anim, idx) => {
      const r = Math.floor(idx / 9);
      const c = idx % 9;
      const delay = (r + c) * 32;

      return Animated.sequence([
        Animated.delay(delay),
        Animated.spring(anim, {
          toValue: 1.24,
          useNativeDriver: true,
          speed: 45,
          bounciness: 12,
        }),
        Animated.spring(anim, {
          toValue: 1,
          useNativeDriver: true,
          speed: 35,
          bounciness: 8,
        }),
      ]);
    });

    Animated.parallel([
      Animated.sequence([
        Animated.spring(boardVictoryScale, {
          toValue: 1.03,
          useNativeDriver: true,
          speed: 30,
          bounciness: 10,
        }),
        Animated.spring(boardVictoryScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 25,
          bounciness: 8,
        }),
      ]),
      Animated.timing(victoryBannerAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      ...waveAnimations,
    ]).start();
  };

  // 1. Carrega preferências e partida salva
  useEffect(() => {
    const loadSavedState = async () => {
      try {
        const [
          savedTheme,
          savedTimerPref,
          savedGraphPref,
          savedColorPref,
          savedGameRaw,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.THEME),
          AsyncStorage.getItem(STORAGE_KEYS.TIMER_ENABLED),
          AsyncStorage.getItem(STORAGE_KEYS.GRAPH_MODE),
          AsyncStorage.getItem(STORAGE_KEYS.COLOR_MODE),
          AsyncStorage.getItem(STORAGE_KEYS.GAME),
        ]);

        if (savedTheme !== null) setDarkMode(JSON.parse(savedTheme));
        if (savedTimerPref !== null) setShowTimer(JSON.parse(savedTimerPref));
        if (savedGraphPref !== null) setGraphMode(JSON.parse(savedGraphPref));
        if (savedColorPref !== null) setColorMode(JSON.parse(savedColorPref));

        if (savedGameRaw !== null) {
          const parsedGame = JSON.parse(savedGameRaw);
          if (Array.isArray(parsedGame.cells) && parsedGame.cells.length === 81) {
            setCells(parsedGame.cells);
            setSolution(parsedGame.solution || []);
            setDifficulty(parsedGame.difficulty ?? 42);
            setElapsedSeconds(parsedGame.elapsedSeconds ?? 0);
            const completed = Boolean(parsedGame.isGameCompleted);
            setIsGameCompleted(completed);
            if (completed) {
              victoryBannerAnim.setValue(1);
            }
          }
        }
      } catch (err) {
        console.warn('Falha ao carregar dados locais:', err);
      } finally {
        setIsStorageLoaded(true);
      }
    };

    loadSavedState();
  }, [victoryBannerAnim]);

  // 2. Salva tema
  useEffect(() => {
    if (!isStorageLoaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(darkMode)).catch(
      (err) => console.warn('Falha ao salvar tema:', err)
    );
  }, [darkMode, isStorageLoaded]);

  // 3. Salva preferência do cronômetro
  useEffect(() => {
    if (!isStorageLoaded) return;
    AsyncStorage.setItem(
      STORAGE_KEYS.TIMER_ENABLED,
      JSON.stringify(showTimer)
    ).catch((err) => console.warn('Falha ao salvar preferência de tempo:', err));
  }, [showTimer, isStorageLoaded]);

  // 4. Salva preferência da informação do grafo
  useEffect(() => {
    if (!isStorageLoaded) return;
    AsyncStorage.setItem(
      STORAGE_KEYS.GRAPH_MODE,
      JSON.stringify(graphMode)
    ).catch((err) => console.warn('Falha ao salvar modo grafo:', err));
  }, [graphMode, isStorageLoaded]);

  // 5. Salva preferência da visualização com cores
  useEffect(() => {
    if (!isStorageLoaded) return;
    AsyncStorage.setItem(
      STORAGE_KEYS.COLOR_MODE,
      JSON.stringify(colorMode)
    ).catch((err) => console.warn('Falha ao salvar modo cores:', err));
  }, [colorMode, isStorageLoaded]);

  // 6. Cronômetro ativo durante o jogo
  useEffect(() => {
    if (screen !== 'game' || isGameCompleted || cells.length === 0) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [screen, isGameCompleted, cells.length]);

  // 7. Salva progresso automaticamente
  useEffect(() => {
    if (!isStorageLoaded || cells.length === 0) return;
    const payload = {
      cells,
      solution,
      difficulty,
      isGameCompleted,
      elapsedSeconds,
    };
    AsyncStorage.setItem(STORAGE_KEYS.GAME, JSON.stringify(payload)).catch(
      (err) => console.warn('Falha ao salvar partida:', err)
    );
  }, [
    cells,
    solution,
    difficulty,
    isGameCompleted,
    elapsedSeconds,
    isStorageLoaded,
  ]);

  const hasActiveGame = cells.length > 0 && !isGameCompleted;

  const createAndOpenGame = (chosenHoles) => {
    setDifficulty(chosenHoles);
    const { puzzle, solution: solvedBoard } = graph.generatePuzzle(chosenHoles);
    const initialCells = puzzle.map((val, idx) => ({
      id: idx,
      value: val,
      fixed: val !== 0,
      notes: [],
      hasConflict: false,
    }));
    setCells(initialCells);
    setSolution(solvedBoard);
    setSelectedVertex(null);
    setNoteMode(false);
    setIsGameCompleted(false);
    setElapsedSeconds(0);
    setPendingDifficulty(null);
    victoryBannerAnim.setValue(0);
    boardVictoryScale.setValue(1);
    setMenuStep('main');
    setScreen('game');
  };

  const handleSelectDifficulty = (diffItem) => {
    if (hasActiveGame) {
      setPendingDifficulty(diffItem);
      setMenuStep('confirm');
    } else {
      createAndOpenGame(diffItem.holes);
    }
  };

  const neighborsSet = useMemo(() => {
    if (selectedVertex === null) return new Set();
    return graph.adj.get(selectedVertex);
  }, [selectedVertex, graph]);

  const selectedGraphInfo = useMemo(() => {
    if (selectedVertex === null || cells.length !== 81) return null;

    const r = Math.floor(selectedVertex / 9);
    const c = selectedVertex % 9;
    const startR = Math.floor(r / 3) * 3;
    const startC = Math.floor(c / 3) * 3;

    const rowNeighbors = [];
    for (let col = 0; col < 9; col++) {
      if (col !== c) rowNeighbors.push(r * 9 + col);
    }

    const colNeighbors = [];
    for (let row = 0; row < 9; row++) {
      if (row !== r) colNeighbors.push(row * 9 + c);
    }

    const boxNeighbors = [];
    for (let br = startR; br < startR + 3; br++) {
      for (let bc = startC; bc < startC + 3; bc++) {
        const id = br * 9 + bc;
        if (id !== selectedVertex && br !== r && bc !== c) {
          boxNeighbors.push(id);
        }
      }
    }

    const neighborValuesSet = new Set();
    graph.adj.get(selectedVertex).forEach((neighborId) => {
      const val = cells[neighborId]?.value;
      if (val && val !== 0) {
        neighborValuesSet.add(val);
      }
    });

    const neighborValues = Array.from(neighborValuesSet).sort((a, b) => a - b);
    const availableColors = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
      (num) => !neighborValuesSet.has(num)
    );

    return {
      vertex: selectedVertex,
      value: cells[selectedVertex]?.value || 0,
      row: r + 1,
      col: c + 1,
      rowNeighbors,
      colNeighbors,
      boxNeighbors,
      neighborValues,
      availableColors,
    };
  }, [selectedVertex, cells, graph]);

  const validateBoard = (updatedCells) => {
    const colorArray = updatedCells.map((c) => c.value);
    return updatedCells.map((cell) => {
      if (cell.value === 0) return { ...cell, hasConflict: false };
      const conflict = Array.from(graph.adj.get(cell.id)).some(
        (neighborId) => colorArray[neighborId] === cell.value
      );
      return { ...cell, hasConflict: conflict };
    });
  };

  const applyColorToVertex = (vertex, value) => {
    setSelectedVertex(vertex);
    setAnimTarget((prev) => ({ id: vertex, seq: prev.seq + 1 }));

    let updated = [...cells];
    updated[vertex] = {
      ...updated[vertex],
      value,
      notes: [],
    };

    graph.adj.get(vertex).forEach((neighborId) => {
      updated[neighborId] = {
        ...updated[neighborId],
        notes: updated[neighborId].notes.filter((n) => n !== value),
      };
    });

    updated = validateBoard(updated);
    setCells(updated);

    const isComplete = updated.every((c) => c.value !== 0 && !c.hasConflict);
    if (isComplete) {
      setIsGameCompleted(true);
      setSelectedVertex(null);
      triggerVictoryAnimation();
    }
  };

  const handleNumberInput = (num) => {
    if (selectedVertex === null || isGameCompleted) return;
    const target = cells[selectedVertex];
    if (!target || target.fixed) return;

    setAnimTarget((prev) => ({
      id: num !== 0 ? selectedVertex : null,
      seq: prev.seq + 1,
    }));

    let updated = [...cells];

    if (noteMode && num !== 0) {
      const exists = target.notes.includes(num);
      const newNotes = exists
        ? target.notes.filter((n) => n !== num)
        : [...target.notes, num].sort();
      updated[selectedVertex] = { ...target, value: 0, notes: newNotes };
    } else {
      updated[selectedVertex] = { ...target, value: num, notes: [] };
      if (num !== 0) {
        graph.adj.get(selectedVertex).forEach((neighborId) => {
          updated[neighborId] = {
            ...updated[neighborId],
            notes: updated[neighborId].notes.filter((n) => n !== num),
          };
        });
      }
    }

    updated = validateBoard(updated);
    setCells(updated);

    const isComplete = updated.every((c) => c.value !== 0 && !c.hasConflict);
    if (isComplete) {
      setIsGameCompleted(true);
      setSelectedVertex(null);
      triggerVictoryAnimation();
    }
  };

  const handleHint = () => {
    if (isGameCompleted) return;
    const currentColors = cells.map((c) => c.value);
    const hint = graph.getNextLogicalHint(currentColors, solution);
    if (!hint) return;

    applyColorToVertex(hint.vertex, hint.value);
  };

  const selectedValue =
    selectedVertex !== null ? cells[selectedVertex]?.value : 0;

  const currentDiffLabel =
    DIFFICULTIES.find((d) => d.holes === difficulty)?.label || '';

  const rows = [];
  if (screen === 'game') {
    for (let r = 0; r < 9; r++) {
      rows.push(cells.slice(r * 9, r * 9 + 9));
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollWrapper}
        showsVerticalScrollIndicator={false}
      >
        {/* CABEÇALHO FIXO */}
        <View style={styles.fixedHeader}>
          <Text style={[styles.menuTitle, { color: theme.title }]}>
            SudokuEdu
          </Text>
          <Text style={[styles.menuSubtitle, { color: theme.subtitle }]}>
            81 vértices • 810 arestas • 9 "cores"
          </Text>
        </View>

        {/* ÁREA DE CONTEÚDO DINÂMICO */}
        <View style={styles.contentArea}>
          {screen === 'menu' ? (
            <View
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                },
              ]}
            >
              {/* Etapa 1: Menu Principal */}
              {menuStep === 'main' && (
                <>
                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    disabled={!hasActiveGame}
                    style={[
                      styles.menuListBtn,
                      {
                        backgroundColor: hasActiveGame
                          ? theme.primaryBtn
                          : theme.disabledBtn,
                      },
                    ]}
                    onPress={() => setScreen('game')}
                  >
                    <Text
                      style={[
                        styles.menuListBtnText,
                        {
                          color: hasActiveGame
                            ? theme.primaryBtnText
                            : theme.disabledBtnText,
                        },
                      ]}
                    >
                      Continuar Jogo
                    </Text>
                  </AnimatedButton>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.menuListBtn,
                      { backgroundColor: theme.secondaryBtn },
                    ]}
                    onPress={() => setMenuStep('new')}
                  >
                    <Text
                      style={[
                        styles.menuListBtnText,
                        { color: theme.secondaryBtnText },
                      ]}
                    >
                      Novo Jogo
                    </Text>
                  </AnimatedButton>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.menuListBtn,
                      {
                        backgroundColor: theme.optionBg,
                        borderWidth: 1,
                        borderColor: theme.optionBorder,
                      },
                    ]}
                    onPress={() => setMenuStep('settings')}
                  >
                    <Text
                      style={[
                        styles.menuListBtnText,
                        { color: theme.optionText },
                      ]}
                    >
                      Configurações
                    </Text>
                  </AnimatedButton>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.menuListBtn,
                      {
                        backgroundColor: theme.optionBg,
                        borderWidth: 1,
                        borderColor: theme.optionBorder,
                      },
                    ]}
                    onPress={() => setMenuStep('rules')}
                  >
                    <Text
                      style={[
                        styles.menuListBtnText,
                        { color: theme.optionText },
                      ]}
                    >
                      Regras
                    </Text>
                  </AnimatedButton>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.menuListBtn,
                      {
                        backgroundColor: theme.optionBg,
                        borderWidth: 1,
                        borderColor: theme.optionBorder,
                        marginBottom: 0,
                      },
                    ]}
                    onPress={() => setMenuStep('about')}
                  >
                    <Text
                      style={[
                        styles.menuListBtnText,
                        { color: theme.optionText },
                      ]}
                    >
                      Sobre
                    </Text>
                  </AnimatedButton>
                </>
              )}

              {/* Etapa 2: Seleção de Dificuldade */}
              {menuStep === 'new' && (
                <>
                  <Text style={[styles.stepTitle, { color: theme.title }]}>
                    Novo Jogo
                  </Text>
                  <Text
                    style={[styles.stepSubtitle, { color: theme.subtitle }]}
                  >
                    Escolha a dificuldade
                  </Text>

                  <View style={styles.menuDiffGroup}>
                    {DIFFICULTIES.map((item) => (
                      <AnimatedButton
                        key={item.label}
                        containerStyle={{ width: '100%' }}
                        style={[
                          styles.menuDiffOption,
                          {
                            backgroundColor: darkMode
                              ? item.darkBg
                              : item.lightBg,
                            borderColor: darkMode
                              ? item.darkBorder
                              : item.lightBorder,
                          },
                        ]}
                        onPress={() => handleSelectDifficulty(item)}
                      >
                        <Text
                          style={[
                            styles.menuDiffTitle,
                            {
                              color: darkMode ? item.darkText : item.lightText,
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </AnimatedButton>
                    ))}
                  </View>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.secondaryBackBtn,
                      { backgroundColor: theme.subBtnBg, marginTop: 18 },
                    ]}
                    onPress={() => setMenuStep('main')}
                  >
                    <Text
                      style={[
                        styles.secondaryBackBtnText,
                        { color: theme.subBtnText },
                      ]}
                    >
                      Voltar
                    </Text>
                  </AnimatedButton>
                </>
              )}

              {/* Etapa 3: Confirmação Final */}
              {menuStep === 'confirm' && pendingDifficulty && (
                <>
                  <Text style={[styles.stepTitle, { color: theme.title }]}>
                    Confirmar Novo Jogo
                  </Text>
                  <Text
                    style={[styles.confirmMessage, { color: theme.subtitle }]}
                  >
                    Você já possui uma partida em andamento. Deseja descartar o
                    progresso atual e iniciar um jogo na dificuldade{' '}
                    <Text
                      style={[
                        styles.confirmHighlight,
                        { color: theme.title },
                      ]}
                    >
                      {pendingDifficulty.label}
                    </Text>
                    ?
                  </Text>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={styles.confirmBtn}
                    onPress={() => createAndOpenGame(pendingDifficulty.holes)}
                  >
                    <Text style={styles.confirmBtnText}>
                      Sim, Criar Novo Jogo
                    </Text>
                  </AnimatedButton>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.secondaryBackBtn,
                      { backgroundColor: theme.subBtnBg },
                    ]}
                    onPress={() => {
                      setPendingDifficulty(null);
                      setMenuStep('new');
                    }}
                  >
                    <Text
                      style={[
                        styles.secondaryBackBtnText,
                        { color: theme.subBtnText },
                      ]}
                    >
                      Voltar
                    </Text>
                  </AnimatedButton>
                </>
              )}

              {/* Etapa 4: Regras do Jogo */}
              {menuStep === 'rules' && (
                <>
                  <Text
                    style={[
                      styles.stepTitle,
                      { color: theme.title, marginBottom: 16 },
                    ]}
                  >
                    Regras do Sudoku
                  </Text>

                  <View style={styles.rulesList}>
                    <View
                      style={[
                        styles.ruleCard,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.ruleItem, { color: theme.optionText }]}
                      >
                        Preencha todas as 81 casas com números de{' '}
                        <Text style={styles.ruleBold}>1 a 9</Text>.
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.ruleCard,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.ruleItem, { color: theme.optionText }]}
                      >
                        Cada <Text style={styles.ruleBold}>linha</Text>,{' '}
                        <Text style={styles.ruleBold}>coluna</Text> e{' '}
                        <Text style={styles.ruleBold}>quadrante 3×3</Text> deve
                        conter todos os números de 1 a 9{' '}
                        <Text style={styles.ruleBold}>sem repetições</Text>.
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.ruleCard,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.ruleItem, { color: theme.optionText }]}
                      >
                        Use o modo <Text style={styles.ruleBold}>Notas</Text>{' '}
                        para anotar candidatos e{' '}
                        <Text style={styles.ruleBold}>Dica</Text> para revelar o
                        próximo passo.
                      </Text>
                    </View>
                  </View>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.secondaryBackBtn,
                      { backgroundColor: theme.subBtnBg, marginTop: 8 },
                    ]}
                    onPress={() => setMenuStep('main')}
                  >
                    <Text
                      style={[
                        styles.secondaryBackBtnText,
                        { color: theme.subBtnText },
                      ]}
                    >
                      Voltar
                    </Text>
                  </AnimatedButton>
                </>
              )}

              {/* Etapa 5: Configurações */}
              {menuStep === 'settings' && (
                <>
                  <Text
                    style={[
                      styles.stepTitle,
                      { color: theme.title, marginBottom: 18 },
                    ]}
                  >
                    Configurações
                  </Text>

                  <View style={styles.settingsList}>
                    <Pressable
                      onPress={() => setDarkMode(!darkMode)}
                      style={[
                        styles.settingRow,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.settingLabel,
                          { color: theme.optionText },
                        ]}
                      >
                        Modo Escuro
                      </Text>

                      <Switch
                        value={darkMode}
                        onValueChange={setDarkMode}
                        trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
                        thumbColor="#ffffff"
                      />
                    </Pressable>

                    <Pressable
                      onPress={() => setShowTimer(!showTimer)}
                      style={[
                        styles.settingRow,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.settingLabel,
                          { color: theme.optionText },
                        ]}
                      >
                        Cronômetro
                      </Text>

                      <Switch
                        value={showTimer}
                        onValueChange={setShowTimer}
                        trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
                        thumbColor="#ffffff"
                      />
                    </Pressable>

                    <Pressable
                      onPress={() => setColorMode(!colorMode)}
                      style={[
                        styles.settingRow,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.settingLabel,
                          { color: theme.optionText },
                        ]}
                      >
                        Visualização com Cores
                      </Text>

                      <Switch
                        value={colorMode}
                        onValueChange={setColorMode}
                        trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
                        thumbColor="#ffffff"
                      />
                    </Pressable>

                    <Pressable
                      onPress={() => setGraphMode(!graphMode)}
                      style={[
                        styles.settingRow,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.settingLabel,
                          { color: theme.optionText },
                        ]}
                      >
                        Informação do Grafo
                      </Text>

                      <Switch
                        value={graphMode}
                        onValueChange={setGraphMode}
                        trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
                        thumbColor="#ffffff"
                      />
                    </Pressable>
                  </View>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.secondaryBackBtn,
                      { backgroundColor: theme.subBtnBg, marginTop: 20 },
                    ]}
                    onPress={() => setMenuStep('main')}
                  >
                    <Text
                      style={[
                        styles.secondaryBackBtnText,
                        { color: theme.subBtnText },
                      ]}
                    >
                      Voltar
                    </Text>
                  </AnimatedButton>
                </>
              )}

              {/* Etapa 6: Sobre */}
              {menuStep === 'about' && (
                <>
                  <Text
                    style={[
                      styles.stepTitle,
                      { color: theme.title, marginBottom: 16 },
                    ]}
                  >
                    Sobre
                  </Text>

                  <View style={styles.rulesList}>
                    <View
                      style={[
                        styles.ruleCard,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.aboutSectionTitle, { color: theme.title }]}
                      >
                        Criação
                      </Text>
                      <Text
                        style={[styles.ruleItem, { color: theme.optionText }]}
                      >
                        O <Text style={styles.ruleBold}>SudokuEdu</Text> foi
                        criado com fins educacionais para tornar o aprendizado
                        de estruturas discretas visual e interativo por meio da
                        prática de quebra-cabeças lógicos.
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.ruleCard,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.aboutSectionTitle, { color: theme.title }]}
                      >
                        Relação com Teoria dos Grafos
                      </Text>
                      <Text
                        style={[styles.ruleItem, { color: theme.optionText }]}
                      >
                        Cada casa do tabuleiro equivale a um{' '}
                        <Text style={styles.ruleBold}>vértice</Text>, totalizando
                        81 nós. Duas casas na mesma linha, coluna ou quadrante
                        são ligadas por uma{' '}
                        <Text style={styles.ruleBold}>aresta</Text>, formando 810
                        conexões. Resolver o jogo corresponde ao problema de{' '}
                        <Text style={styles.ruleBold}>coloração de grafos</Text>
                        : atribuir uma das 9 cores a cada vértice sem que dois
                        vizinhos diretos compartilhem a mesma cor.
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.ruleCard,
                        {
                          backgroundColor: theme.optionBg,
                          borderColor: theme.optionBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.aboutSectionTitle, { color: theme.title }]}
                      >
                        Créditos
                      </Text>
                      <Text
                        style={[styles.ruleItem, { color: theme.optionText }]}
                      >
                        Desenvolvido sob responsabilidade de{' '}
                        <Text style={styles.ruleBold}>Ian Miranda</Text>, com
                        auxílio de inteligência artificial.
                      </Text>
                    </View>
                  </View>

                  <AnimatedButton
                    containerStyle={{ width: '100%' }}
                    style={[
                      styles.secondaryBackBtn,
                      { backgroundColor: theme.subBtnBg, marginTop: 8 },
                    ]}
                    onPress={() => setMenuStep('main')}
                  >
                    <Text
                      style={[
                        styles.secondaryBackBtnText,
                        { color: theme.subBtnText },
                      ]}
                    >
                      Voltar
                    </Text>
                  </AnimatedButton>
                </>
              )}
            </View>
          ) : (
            /* TELA DO TABULEIRO */
            <View
              style={[
                styles.gameContainer,
                isWideScreen && [
                  styles.gameContainerWide,
                  {
                    backgroundColor: theme.workspaceBg,
                    borderColor: theme.cardBorder,
                  },
                ],
              ]}
            >
              {graphMode && !isGameCompleted && isWideScreen && (
                <View style={styles.sidePanelColumn}>
                  <View style={styles.topBarSpacer} />
                  <GraphStructurePanel
                    width={sidePanelWidth}
                    boardHeight={boardOuterSize}
                    isWideScreen={true}
                    theme={theme}
                    colorMode={colorMode}
                    selectedGraphInfo={selectedGraphInfo}
                    cells={cells}
                    onSelectVertex={(id) => setSelectedVertex(id)}
                  />
                  <View
                    style={{
                      height: Math.max(38, cellSize * 1.05) + 56,
                    }}
                  />
                </View>
              )}

              <View style={styles.mainBoardColumn}>
                <View style={[styles.topBar, { width: boardOuterSize }]}>
                  <View style={styles.topBarLeft}>
                    <AnimatedButton
                      style={[
                        styles.backBtn,
                        { backgroundColor: theme.actionBg },
                      ]}
                      onPress={() => {
                        setMenuStep('main');
                        setScreen('menu');
                      }}
                    >
                      <Text
                        style={[styles.backBtnText, { color: theme.title }]}
                      >
                        ← Menu
                      </Text>
                    </AnimatedButton>
                  </View>

                  <View style={styles.topBarCenter}>
                    {showTimer && (
                      <View
                        style={[
                          styles.timerBadge,
                          {
                            backgroundColor: theme.optionBg,
                            borderColor: theme.optionBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[styles.timerText, { color: theme.title }]}
                        >
                          ⏱ {formatTime(elapsedSeconds)}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.topBarRight}>
                    <Text
                      style={[styles.gameDiffTag, { color: theme.subtitle }]}
                    >
                      Dificuldade: {currentDiffLabel}
                    </Text>
                  </View>
                </View>

                {graphMode && !isGameCompleted && !isWideScreen && (
                  <GraphStructurePanel
                    width={boardOuterSize}
                    boardHeight={boardOuterSize}
                    isWideScreen={false}
                    theme={theme}
                    colorMode={colorMode}
                    selectedGraphInfo={selectedGraphInfo}
                    cells={cells}
                    onSelectVertex={(id) => setSelectedVertex(id)}
                  />
                )}

                <Animated.View
                  style={[
                    styles.boardOuter,
                    {
                      borderColor: theme.boardThickBorder,
                      backgroundColor: theme.boardBg,
                      transform: [{ scale: boardVictoryScale }],
                    },
                  ]}
                >
                  {rows.map((rowCells, rowIndex) => {
                    const isThickBottom = rowIndex % 3 === 2 && rowIndex !== 8;
                    const isLastRow = rowIndex === 8;

                    return (
                      <View
                        key={rowIndex}
                        style={[styles.boardRow, { height: cellSize }]}
                      >
                        {rowCells.map((cell, colIndex) => {
                          const isSelected = cell.id === selectedVertex;
                          const isNeighbor = neighborsSet.has(cell.id);
                          const isSameNumber =
                            selectedValue !== 0 && cell.value === selectedValue;

                          const isThickRight =
                            colIndex % 3 === 2 && colIndex !== 8;
                          const isLastCol = colIndex === 8;

                          let cellBg = 'transparent';
                          if (cell.hasConflict) {
                            cellBg = theme.conflictBg;
                          } else if (isSelected) {
                            cellBg = theme.selectedBg;
                          } else if (isSameNumber) {
                            cellBg = theme.sameNumberBg;
                          } else if (isNeighbor) {
                            cellBg = theme.neighborBg;
                          }

                          return (
                            <AnimatedCell
                              key={cell.id}
                              cell={cell}
                              cellSize={cellSize}
                              cellBg={cellBg}
                              isLastCol={isLastCol}
                              isThickRight={isThickRight}
                              isLastRow={isLastRow}
                              isThickBottom={isThickBottom}
                              theme={theme}
                              darkMode={darkMode}
                              isSelected={isSelected}
                              graphMode={graphMode}
                              colorMode={colorMode}
                              isGameCompleted={isGameCompleted}
                              onPress={() => {
                                setAnimTarget((prev) => ({
                                  id: null,
                                  seq: prev.seq + 1,
                                }));
                                setSelectedVertex(cell.id);
                              }}
                              victoryAnim={cellVictoryAnims[cell.id]}
                              shouldAnimate={animTarget.id === cell.id}
                              animSeq={animTarget.seq}
                            />
                          );
                        })}
                      </View>
                    );
                  })}
                </Animated.View>

                {isGameCompleted ? (
                  <Animated.View
                    style={[
                      styles.victoryBanner,
                      {
                        width: boardOuterSize,
                        backgroundColor: theme.victoryBg,
                        borderColor: theme.victoryBorder,
                        opacity: victoryBannerAnim,
                        transform: [
                          {
                            translateY: victoryBannerAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [12, 0],
                            }),
                          },
                          {
                            scale: victoryBannerAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.95, 1],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    <View style={styles.victoryTextGroup}>
                      <Text
                        style={[
                          styles.victoryTitle,
                          { color: theme.victoryTitle },
                        ]}
                      >
                        Tabuleiro Concluído!
                      </Text>
                      <Text
                        style={[
                          styles.victorySubtitle,
                          { color: theme.victorySub },
                        ]}
                      >
                        {showTimer
                          ? `Parabéns! Resolvido em ${formatTime(
                              elapsedSeconds
                            )}.`
                          : 'Parabéns! Você resolveu todo o desafio com sucesso.'}
                      </Text>
                    </View>
                    <AnimatedButton
                      style={[
                        styles.victoryMenuBtn,
                        { backgroundColor: theme.victoryBtn },
                      ]}
                      onPress={() => {
                        setMenuStep('main');
                        setScreen('menu');
                      }}
                    >
                      <Text style={styles.victoryMenuBtnText}>Menu</Text>
                    </AnimatedButton>
                  </Animated.View>
                ) : (
                  <>
                    <View
                      style={[styles.actionsRow, { width: boardOuterSize }]}
                    >
                      <AnimatedButton
                        containerStyle={{ flex: 1 }}
                        style={[
                          styles.actionBtn,
                          {
                            backgroundColor: noteMode
                              ? theme.primaryBtn
                              : theme.actionBg,
                          },
                        ]}
                        onPress={() => setNoteMode(!noteMode)}
                      >
                        <Text
                          style={[
                            styles.actionText,
                            {
                              color: noteMode ? '#ffffff' : theme.actionText,
                            },
                          ]}
                        >
                          Notas: {noteMode ? 'ON' : 'OFF'}
                        </Text>
                      </AnimatedButton>

                      <AnimatedButton
                        containerStyle={{ flex: 1 }}
                        style={[
                          styles.actionBtn,
                          { backgroundColor: theme.actionBg },
                        ]}
                        onPress={() => handleNumberInput(0)}
                      >
                        <Text
                          style={[
                            styles.actionText,
                            { color: theme.actionText },
                          ]}
                        >
                          Apagar
                        </Text>
                      </AnimatedButton>

                      <AnimatedButton
                        containerStyle={{ flex: 1 }}
                        style={[
                          styles.actionBtn,
                          { backgroundColor: theme.actionBg },
                        ]}
                        onPress={handleHint}
                      >
                        <Text
                          style={[
                            styles.actionText,
                            { color: theme.actionText },
                          ]}
                        >
                          Dica
                        </Text>
                      </AnimatedButton>
                    </View>

                    <View style={[styles.numpad, { width: boardOuterSize }]}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <AnimatedButton
                          key={num}
                          containerStyle={{ flex: 1 }}
                          scaleTo={0.9}
                          style={[
                            styles.numBtn,
                            {
                              height: Math.max(38, cellSize * 1.05),
                              backgroundColor: theme.numBtnBg,
                              borderColor: theme.numBtnBorder,
                            },
                          ]}
                          onPress={() => handleNumberInput(num)}
                        >
                          <Text
                            style={[
                              styles.numBtnText,
                              {
                                color: colorMode
                                  ? VERTEX_COLORS[num]
                                  : theme.numBtnText,
                              },
                            ]}
                          >
                            {num}
                          </Text>
                        </AnimatedButton>
                      ))}
                    </View>
                  </>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollWrapper: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  fixedHeader: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 14,
  },
  menuTitle: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 2,
    userSelect: 'none',
  },
  menuSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    userSelect: 'none',
  },
  contentArea: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
  },
  menuListBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  menuListBtnText: {
    fontSize: 16,
    fontWeight: '700',
    userSelect: 'none',
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
    userSelect: 'none',
  },
  stepSubtitle: {
    fontSize: 14,
    marginBottom: 20,
    userSelect: 'none',
  },
  menuDiffGroup: {
    width: '100%',
    gap: 10,
  },
  menuDiffOption: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  menuDiffTitle: {
    fontSize: 16,
    fontWeight: '700',
    userSelect: 'none',
  },
  confirmMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 24,
    userSelect: 'none',
  },
  confirmHighlight: {
    fontWeight: '700',
  },
  confirmBtn: {
    width: '100%',
    backgroundColor: '#dc2626',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  confirmBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    userSelect: 'none',
  },
  secondaryBackBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryBackBtnText: {
    fontSize: 15,
    fontWeight: '700',
    userSelect: 'none',
  },
  rulesList: {
    width: '100%',
    gap: 10,
    marginBottom: 16,
  },
  ruleCard: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  aboutSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
    userSelect: 'none',
  },
  ruleItem: {
    fontSize: 13.5,
    lineHeight: 20,
    userSelect: 'none',
  },
  ruleBold: {
    fontWeight: '700',
  },
  settingsList: {
    width: '100%',
    gap: 10,
  },
  settingRow: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700',
    userSelect: 'none',
  },
  gameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  gameContainerWide: {
    width: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  sidePanelColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarSpacer: {
    height: 36,
  },
  mainBoardColumn: {
    alignItems: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  topBarLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  topBarCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  backBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    userSelect: 'none',
  },
  timerBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  timerText: {
    fontSize: 13.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    userSelect: 'none',
  },
  gameDiffTag: {
    fontSize: 13.5,
    fontWeight: '700',
    userSelect: 'none',
  },
  graphPanel: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    overflow: 'hidden',
  },
  graphPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 20,
    marginBottom: 6,
  },
  graphPanelTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    flexShrink: 1,
    userSelect: 'none',
  },
  graphPanelPrompt: {
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 16,
    flexShrink: 1,
    userSelect: 'none',
  },
  subgraphDiagram: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 6,
  },
  centralNodeCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centralVertexNode: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centralVertexId: {
    fontSize: 11.5,
    fontWeight: '800',
    userSelect: 'none',
  },
  centralVertexVal: {
    fontSize: 10.5,
    fontWeight: '700',
    userSelect: 'none',
  },
  clustersCol: {
    flex: 1,
    gap: 6,
  },
  clusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  edgeBranch: {
    width: 6,
    height: 1.5,
  },
  clusterLabel: {
    fontSize: 10,
    fontWeight: '700',
    width: 48,
    userSelect: 'none',
  },
  neighborNodesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2.5,
    flex: 1,
    flexWrap: 'wrap',
  },
  neighborMiniNode: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  neighborMiniText: {
    fontWeight: '800',
    userSelect: 'none',
  },
  summariesContainer: {
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 0.5,
  },
  domainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    minHeight: 20,
  },
  domainLabel: {
    fontSize: 11,
    fontWeight: '700',
    userSelect: 'none',
  },
  domainChips: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 3,
    flex: 1,
  },
  domainChip: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  domainChipText: {
    fontSize: 10,
    fontWeight: '800',
    userSelect: 'none',
  },
  domainEmptyText: {
    fontSize: 11,
    fontWeight: '600',
    userSelect: 'none',
  },
  victoryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  victoryTextGroup: {
    flex: 1,
    paddingRight: 8,
  },
  victoryTitle: {
    fontSize: 15,
    fontWeight: '800',
    userSelect: 'none',
  },
  victorySubtitle: {
    fontSize: 12,
    userSelect: 'none',
  },
  victoryMenuBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  victoryMenuBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    userSelect: 'none',
  },
  boardOuter: {
    borderWidth: 2.5,
  },
  boardRow: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  vertexIndexTag: {
    position: 'absolute',
    top: 1,
    left: 2,
    fontSize: 7.5,
    fontWeight: '600',
    userSelect: 'none',
  },
  graphColorNode: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    userSelect: 'none',
  },
  notesContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
    padding: 1,
  },
  noteRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  noteText: {
    flex: 1,
    textAlign: 'center',
    userSelect: 'none',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  actionBtn: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    userSelect: 'none',
  },
  numpad: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  numBtn: {
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numBtnText: {
    fontSize: 19,
    fontWeight: '700',
    userSelect: 'none',
  },
});