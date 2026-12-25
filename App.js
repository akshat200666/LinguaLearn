
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';

const words = [
  { id: 1, english: 'Hello', hindi: 'नमस्ते', pronunciation: 'Namaste', category: 'Greetings' },
  { id: 2, english: 'Thank you', hindi: 'धन्यवाद', pronunciation: 'Dhanyavaad', category: 'Greetings' },
  { id: 3, english: 'Good morning', hindi: 'सुप्रभात', pronunciation: 'Suprabhaat', category: 'Greetings' },
  { id: 4, english: 'Goodbye', hindi: 'अलविदा', pronunciation: 'Alvida', category: 'Greetings' },
  { id: 5, english: 'Water', hindi: 'पानी', pronunciation: 'Paani', category: 'Food' },
  { id: 6, english: 'Food', hindi: 'खाना', pronunciation: 'Khaana', category: 'Food' },
  { id: 7, english: 'Milk', hindi: 'दूध', pronunciation: 'Doodh', category: 'Food' },
  { id: 8, english: 'Apple', hindi: 'सेब', pronunciation: 'Seb', category: 'Food' },
  { id: 9, english: 'Where is the hotel?', hindi: 'होटल कहाँ है?', pronunciation: 'Hotel kahaan hai?', category: 'Travel' },
  { id: 10, english: 'How much?', hindi: 'कितने का है?', pronunciation: 'Kitne ka hai?', category: 'Travel' },
  { id: 11, english: 'Train', hindi: 'रेलगाड़ी', pronunciation: 'Railgaadi', category: 'Travel' },
  { id: 12, english: 'Help me', hindi: 'मेरी मदद कीजिए', pronunciation: 'Meri madad kijiye', category: 'Travel' },
  { id: 13, english: 'Beautiful', hindi: 'सुंदर', pronunciation: 'Sundar', category: 'Daily Life' },
  { id: 14, english: 'Friend', hindi: 'दोस्त', pronunciation: 'Dost', category: 'Daily Life' },
  { id: 15, english: 'Book', hindi: 'किताब', pronunciation: 'Kitaab', category: 'Daily Life' },
  { id: 16, english: 'Water please', hindi: 'कृपया पानी दीजिए', pronunciation: 'Kripya paani dijiye', category: 'Daily Life' }
];

const categories = ['All', 'Greetings', 'Food', 'Travel', 'Daily Life'];

const questions = [
  { question: 'What is the Hindi meaning of Hello?', answer: 'नमस्ते', options: ['धन्यवाद', 'नमस्ते', 'पानी', 'अलविदा'] },
  { question: 'What does पानी mean?', answer: 'Water', options: ['Food', 'Milk', 'Water', 'Book'] },
  { question: 'How do you say Thank you?', answer: 'धन्यवाद', options: ['नमस्ते', 'धन्यवाद', 'सुंदर', 'दोस्त'] },
  { question: 'What is the meaning of दोस्त?', answer: 'Friend', options: ['Book', 'Train', 'Friend', 'Water'] },
  { question: 'What does किताब mean?', answer: 'Book', options: ['Book', 'Apple', 'Hotel', 'Food'] },
  { question: 'How do you say Good morning?', answer: 'सुप्रभात', options: ['अलविदा', 'सुंदर', 'सुप्रभात', 'पानी'] },
  { question: 'What is the Hindi word for Milk?', answer: 'दूध', options: ['सेब', 'दूध', 'खाना', 'किताब'] },
  { question: 'What does सुंदर mean?', answer: 'Beautiful', options: ['Beautiful', 'Friend', 'Train', 'Hello'] }
];

export default function App() {
  const [tab, setTab] = useState('Learn');
  const [category, setCategory] = useState('All');
  const [cardIndex, setCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [learned, setLearned] = useState([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const saved = await AsyncStorage.getItem('lingualearn-progress');
        if (saved) {
          const data = JSON.parse(saved);
          setLearned(data.learned || []);
          setCorrect(data.correct || 0);
          setAnswered(data.answered || 0);
        }
      } catch (error) {
        Alert.alert('Error', 'Could not load your learning progress.');
      } finally {
        setLoaded(true);
      }
    };

    loadProgress();
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(
        'lingualearn-progress',
        JSON.stringify({ learned, correct, answered })
      ).catch(() => {
        Alert.alert('Error', 'Could not save your progress.');
      });
    }
  }, [learned, correct, answered, loaded]);

  const filteredWords = category === 'All'
    ? words
    : words.filter(item => item.category === category);

  const currentWord = filteredWords[cardIndex];

  const speakWord = word => {
    Speech.stop();
    Speech.speak(word, {
      language: 'hi-IN',
      rate: 0.85
    });
  };

  const markLearned = id => {
    setLearned(previous =>
      previous.includes(id) ? previous : [...previous, id]
    );
  };

  const nextCard = () => {
    setShowAnswer(false);
    setCardIndex(previous => (previous + 1) % filteredWords.length);
  };

  const previousCard = () => {
    setShowAnswer(false);
    setCardIndex(previous =>
      (previous - 1 + filteredWords.length) % filteredWords.length
    );
  };

  const chooseAnswer = option => {
    if (selected) return;

    setSelected(option);
    setAnswered(previous => previous + 1);

    if (option === questions[quizIndex].answer) {
      setCorrect(previous => previous + 1);
    }
  };

  const nextQuestion = () => {
    if (quizIndex === questions.length - 1) {
      setQuizFinished(true);
    } else {
      setQuizIndex(previous => previous + 1);
      setSelected('');
    }
  };

  const restartQuiz = () => {
    setQuizIndex(0);
    setSelected('');
    setCorrect(0);
    setAnswered(0);
    setQuizFinished(false);
  };

  const renderLearn = () => (
    <>
      <Text style={styles.sectionTitle}>Explore Vocabulary</Text>
      <Text style={styles.muted}>Choose a category to start learning.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.map(item => (
          <TouchableOpacity
            key={item}
            style={[styles.category, category === item && styles.activeCategory]}
            onPress={() => {
              setCategory(item);
              setCardIndex(0);
              setShowAnswer(false);
            }}
          >
            <Text style={[styles.categoryText, category === item && styles.activeCategoryText]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.wordCard}>
        <Text style={styles.cardNumber}>
          WORD {cardIndex + 1} OF {filteredWords.length}
        </Text>
        <Text style={styles.englishWord}>{currentWord.english}</Text>
        <Text style={styles.categoryLabel}>{currentWord.category}</Text>

        <View style={styles.divider} />

        <Text style={styles.translationLabel}>HINDI TRANSLATION</Text>
        <Text style={styles.hindiWord}>{currentWord.hindi}</Text>
        <Text style={styles.pronunciation}>{currentWord.pronunciation}</Text>

        <TouchableOpacity
          style={styles.speakButton}
          onPress={() => speakWord(currentWord.hindi)}
        >
          <Text style={styles.speakText}>🔊 Hear Pronunciation</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.learnedButton}
          onPress={() => markLearned(currentWord.id)}
        >
          <Text style={styles.learnedText}>
            {learned.includes(currentWord.id) ? '✓ Learned' : 'Mark as Learned'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.navigation}>
        <TouchableOpacity style={styles.navButton} onPress={previousCard}>
          <Text style={styles.navText}>← Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={nextCard}>
          <Text style={styles.navText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderFlashcards = () => (
    <>
      <Text style={styles.sectionTitle}>Flashcard Practice</Text>
      <Text style={styles.muted}>Test your vocabulary memory.</Text>

      <TouchableOpacity
        style={styles.flashCard}
        onPress={() => setShowAnswer(previous => !previous)}
      >
        <Text style={styles.cardNumber}>
          CARD {cardIndex + 1} / {filteredWords.length}
        </Text>
        <Text style={styles.flashWord}>
          {showAnswer ? currentWord.hindi : currentWord.english}
        </Text>
        <Text style={styles.flashHint}>
          {showAnswer ? currentWord.pronunciation : 'Tap to reveal translation'}
        </Text>
        <Text style={styles.tapText}>TAP TO FLIP</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.speakButton}
        onPress={() => speakWord(currentWord.hindi)}
      >
        <Text style={styles.speakText}>🔊 Listen to Hindi</Text>
      </TouchableOpacity>

      <View style={styles.navigation}>
        <TouchableOpacity style={styles.navButton} onPress={previousCard}>
          <Text style={styles.navText}>← Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={nextCard}>
          <Text style={styles.navText}>Next →</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.learnedButton}
        onPress={() => markLearned(currentWord.id)}
      >
        <Text style={styles.learnedText}>
          {learned.includes(currentWord.id) ? '✓ Learned' : 'Mark as Learned'}
        </Text>
      </TouchableOpacity>
    </>
  );

  const renderQuiz = () => {
    if (quizFinished) {
      return (
        <View style={styles.resultCard}>
          <Text style={styles.resultEmoji}>🏆</Text>
          <Text style={styles.resultTitle}>Quiz Completed!</Text>
          <Text style={styles.resultScore}>
            {correct} / {questions.length}
          </Text>
          <Text style={styles.muted}>Correct answers</Text>
          <Text style={styles.resultMessage}>
            {correct >= 6 ? 'Excellent work!' : 'Keep practising. You can do it!'}
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={restartQuiz}>
            <Text style={styles.primaryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const question = questions[quizIndex];

    return (
      <>
        <Text style={styles.sectionTitle}>Vocabulary Quiz</Text>
        <Text style={styles.muted}>
          Question {quizIndex + 1} of {questions.length}
        </Text>

        <View style={styles.quizCard}>
          <Text style={styles.quizQuestion}>{question.question}</Text>

          {question.options.map(option => {
            const isCorrect = option === question.answer;
            const isSelected = selected === option;

            return (
              <TouchableOpacity
                key={option}
                style={[
                  styles.option,
                  isSelected && (isCorrect ? styles.correctOption : styles.wrongOption),
                  selected && isCorrect && styles.correctOption
                ]}
                onPress={() => chooseAnswer(option)}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            );
          })}

          {selected !== '' && (
            <>
              <Text style={styles.feedback}>
                {selected === question.answer ? '✓ Correct answer!' : '✗ Correct answer: ' + question.answer}
              </Text>
              <TouchableOpacity style={styles.primaryButton} onPress={nextQuestion}>
                <Text style={styles.primaryText}>
                  {quizIndex === questions.length - 1 ? 'See Results' : 'Next Question →'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </>
    );
  };

  const renderProgress = () => (
    <>
      <Text style={styles.sectionTitle}>Your Learning Progress</Text>
      <Text style={styles.muted}>Keep practising every day.</Text>

      <View style={styles.progressCard}>
        <Text style={styles.progressEmoji}>📚</Text>
        <Text style={styles.progressNumber}>{learned.length}</Text>
        <Text style={styles.progressLabel}>Words Learned</Text>
        <View style={styles.progressBackground}>
          <View style={[styles.progressFill, { width: `${learned.length / words.length * 100}%` }]} />
        </View>
        <Text style={styles.muted}>{Math.round(learned.length / words.length * 100)}% vocabulary completed</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{answered}</Text>
          <Text style={styles.statLabel}>Quiz Attempts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{correct}</Text>
          <Text style={styles.statLabel}>Correct Answers</Text>
        </View>
      </View>

      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>Quiz Accuracy</Text>
        <Text style={styles.progressNumber}>
          {answered ? Math.round(correct / answered * 100) : 0}%
        </Text>
        <Text style={styles.muted}>Based on your quiz attempts</Text>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.logo}>LINGUALEARN</Text>
        <Text style={styles.headerTitle}>Learn Hindi 🇮🇳</Text>
        <Text style={styles.headerSubtitle}>One word at a time.</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {tab === 'Learn' && renderLearn()}
        {tab === 'Flashcards' && renderFlashcards()}
        {tab === 'Quiz' && renderQuiz()}
        {tab === 'Progress' && renderProgress()}
      </ScrollView>

      <View style={styles.bottomNav}>
        {['Learn', 'Flashcards', 'Quiz', 'Progress'].map((item, index) => (
          <TouchableOpacity
            key={item}
            style={styles.navItem}
            onPress={() => setTab(item)}
          >
            <Text style={styles.navIcon}>
              {['📖', '🗂️', '🎯', '📊'][index]}
            </Text>
            <Text style={[styles.navItemText, tab === item && styles.activeNavText]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4FF'
  },
  header: {
    backgroundColor: '#5636B5',
    paddingTop: 65,
    paddingHorizontal: 22,
    paddingBottom: 28
  },
  logo: {
    color: '#D8CEFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 3
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
    marginTop: 18
  },
  headerSubtitle: {
    color: '#DED6FF',
    marginTop: 6,
    fontSize: 14
  },
  content: {
    flex: 1,
    padding: 20
  },
  sectionTitle: {
    color: '#28213F',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8
  },
  muted: {
    color: '#89849B',
    fontSize: 13,
    marginTop: 7,
    marginBottom: 17
  },
  category: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 9,
    marginBottom: 20,
    marginTop: 5
  },
  activeCategory: {
    backgroundColor: '#5636B5'
  },
  categoryText: {
    color: '#625C74',
    fontSize: 12,
    fontWeight: '600'
  },
  activeCategoryText: {
    color: '#FFFFFF'
  },
  wordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 23,
    alignItems: 'center',
    elevation: 3
  },
  cardNumber: {
    color: '#938BA8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2
  },
  englishWord: {
    color: '#33265F',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 25,
    textAlign: 'center'
  },
  categoryLabel: {
    color: '#8C79C6',
    marginTop: 9,
    fontSize: 12
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEAF5',
    width: '100%',
    marginVertical: 24
  },
  translationLabel: {
    color: '#9992A9',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2
  },
  hindiWord: {
    color: '#5636B5',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 17
  },
  pronunciation: {
    color: '#8B849D',
    fontSize: 13,
    marginTop: 8
  },
  speakButton: {
    backgroundColor: '#EEE9FF',
    padding: 14,
    borderRadius: 12,
    marginTop: 19,
    alignItems: 'center'
  },
  speakText: {
    color: '#5636B5',
    fontWeight: 'bold'
  },
  learnedButton: {
    backgroundColor: '#E4F5EA',
    padding: 15,
    borderRadius: 12,
    marginTop: 13,
    alignItems: 'center'
  },
  learnedText: {
    color: '#247A46',
    fontWeight: 'bold'
  },
  navigation: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
    marginBottom: 20
  },
  navButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center'
  },
  navText: {
    color: '#5636B5',
    fontWeight: 'bold'
  },
  flashCard: {
    backgroundColor: '#5636B5',
    minHeight: 280,
    borderRadius: 24,
    padding: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20
  },
  flashWord: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 35
  },
  flashHint: {
    color: '#E0D8FF',
    fontSize: 16,
    marginTop: 15
  },
  tapText: {
    color: '#D2C7FF',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 40
  },
  quizCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginTop: 20
  },
  quizQuestion: {
    color: '#30244D',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 23
  },
  option: {
    backgroundColor: '#F4F1FC',
    padding: 16,
    borderRadius: 12,
    marginBottom: 11
  },
  optionText: {
    color: '#40365B',
    fontSize: 15,
    fontWeight: '600'
  },
  correctOption: {
    backgroundColor: '#DDF5E4',
    borderWidth: 1,
    borderColor: '#49A66B'
  },
  wrongOption: {
    backgroundColor: '#FFE3E3',
    borderWidth: 1,
    borderColor: '#E26D6D'
  },
  feedback: {
    color: '#5636B5',
    fontWeight: 'bold',
    marginVertical: 15
  },
  primaryButton: {
    backgroundColor: '#5636B5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 22,
    alignItems: 'center',
    marginTop: 30
  },
  resultEmoji: {
    fontSize: 55
  },
  resultTitle: {
    color: '#30244D',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 15
  },
  resultScore: {
    color: '#5636B5',
    fontSize: 48,
    fontWeight: 'bold',
    marginTop: 15
  },
  resultMessage: {
    color: '#5636B5',
    marginTop: 20,
    fontWeight: 'bold'
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    padding: 23,
    borderRadius: 20,
    marginTop: 20,
    alignItems: 'center'
  },
  progressEmoji: {
    fontSize: 35
  },
  progressNumber: {
    color: '#5636B5',
    fontSize: 39,
    fontWeight: 'bold',
    marginTop: 12
  },
  progressLabel: {
    color: '#49415D',
    fontWeight: 'bold',
    marginTop: 8
  },
  progressBackground: {
    height: 10,
    width: '100%',
    backgroundColor: '#EEEAF5',
    borderRadius: 10,
    marginTop: 20,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8063DB',
    borderRadius: 10
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center'
  },
  statNumber: {
    color: '#5636B5',
    fontSize: 28,
    fontWeight: 'bold'
  },
  statLabel: {
    color: '#89849B',
    fontSize: 11,
    marginTop: 8
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingTop: 12,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: '#EEEAF5'
  },
  navItem: {
    flex: 1,
    alignItems: 'center'
  },
  navIcon: {
    fontSize: 20
  },
  navItemText: {
    color: '#9992A9',
    fontSize: 10,
    marginTop: 5
  },
  activeNavText: {
    color: '#5636B5',
    fontWeight: 'bold'
  }
});
