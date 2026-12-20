-- Starter words and phrases for the dictionary.
-- Run languages.sql first.
-- Re-runnable: a word is skipped when its language already has it with the same part of speech and the same
-- translation or definition, so entries edited in the app are left alone.
BEGIN;

CREATE TEMP TABLE seed_word (
  language text, word text, part_of_speech text, translation text, definition text, example text
) ON COMMIT DROP;

INSERT INTO seed_word VALUES
  -- ==================== Asante Twi ====================
  ('Asante Twi', 'Akwaaba', 'Interjection', 'Welcome', 'Greeting for someone who has just arrived', NULL),
  ('Asante Twi', 'Maakye', 'Interjection', 'Good morning', 'Greeting used in the morning', NULL),
  ('Asante Twi', 'Maaha', 'Interjection', 'Good afternoon', 'Greeting used in the afternoon', NULL),
  ('Asante Twi', 'Maadwo', 'Interjection', 'Good evening', 'Greeting used in the evening', NULL),
  ('Asante Twi', 'Ɛte sɛn?', 'Phrase', 'How are you?', 'Asks how someone is doing', NULL),
  ('Asante Twi', 'Me ho yɛ', 'Phrase', 'I am fine', 'Reply to a question about your wellbeing', NULL),
  ('Asante Twi', 'Medaase', 'Phrase', 'Thank you', 'Expresses thanks', NULL),
  ('Asante Twi', 'Mepa wo kyɛw', 'Phrase', 'Please', 'Makes a request or reply polite', NULL),
  ('Asante Twi', 'Kosɛ', 'Interjection', 'Sorry', 'Expresses sympathy for someone''s trouble or pain', NULL),
  ('Asante Twi', 'Da yie', 'Phrase', 'Good night', 'Wishes someone a good sleep', NULL),
  ('Asante Twi', 'Nante yie', 'Phrase', 'Safe journey', 'Said to someone who is leaving', NULL),
  ('Asante Twi', 'Medɔ wo', 'Phrase', 'I love you', 'Tells someone that you love them', NULL),
  ('Asante Twi', 'Gye Nyame', 'Phrase', 'Except God', 'Adinkra symbol and saying on the supremacy of God', NULL),
  ('Asante Twi', 'Sankɔfa', 'Phrase', 'Go back and fetch it', 'Adinkra symbol and saying on learning from the past', NULL),
  ('Asante Twi', 'aane', 'Interjection', 'yes', 'Expresses agreement', NULL),
  ('Asante Twi', 'daabi', 'Interjection', 'no', 'Expresses refusal or disagreement', NULL),
  ('Asante Twi', 'bra', 'Verb', 'come', 'To move towards the speaker (used as a command)', 'Bra ha.'),
  ('Asante Twi', 'kɔ', 'Verb', 'go', 'To move from one place to another', 'Kɔ fie.'),
  ('Asante Twi', 'didi', 'Verb', 'eat', 'To have a meal', NULL),
  ('Asante Twi', 'nom', 'Verb', 'drink', 'To take in a liquid', 'Nom nsuo.'),
  ('Asante Twi', 'da', 'Verb', 'sleep', 'To rest in sleep', NULL),
  ('Asante Twi', 'kasa', 'Verb', 'speak', 'To talk', 'Kasa Twi.'),
  ('Asante Twi', 'kasa', 'Noun', 'language', 'A system of speech used by a people', NULL),
  ('Asante Twi', 'hwɛ', 'Verb', 'look', 'To direct your eyes at something', NULL),
  ('Asante Twi', 'nsuo', 'Noun', 'water', 'Clear liquid that people drink', 'Mepɛ nsuo.'),
  ('Asante Twi', 'aduane', 'Noun', 'food', 'What people eat', NULL),
  ('Asante Twi', 'nkwan', 'Noun', 'soup', 'Liquid dish eaten with foods such as fufu', NULL),
  ('Asante Twi', 'ɛmo', 'Noun', 'rice', 'Grain that is cooked and eaten', NULL),
  ('Asante Twi', 'fie', 'Noun', 'home', 'The place where a person lives', 'Me wɔ fie.'),
  ('Asante Twi', 'sika', 'Noun', 'money', 'What is used to pay for things; also gold', NULL),
  ('Asante Twi', 'ɔdɔ', 'Noun', 'love', 'Deep affection for someone', NULL),
  ('Asante Twi', 'nipa', 'Noun', 'person', 'A human being', NULL),
  ('Asante Twi', 'ɔbaa', 'Noun', 'woman', 'An adult female person', NULL),
  ('Asante Twi', 'ɔbarima', 'Noun', 'man', 'An adult male person', NULL),
  ('Asante Twi', 'abofra', 'Noun', 'child', 'A young person', NULL),
  ('Asante Twi', 'maame', 'Noun', 'mother', 'A female parent', NULL),
  ('Asante Twi', 'papa', 'Noun', 'father', 'A male parent', NULL),
  ('Asante Twi', 'papa', 'Adjective', 'good', 'Of good quality or character', NULL),
  ('Asante Twi', 'ɔkraman', 'Noun', 'dog', 'Animal kept as a pet or to guard the home', NULL),
  ('Asante Twi', 'agyinamoa', 'Noun', 'cat', 'Small animal kept as a pet and to catch mice', NULL),
  ('Asante Twi', 'akokɔ', 'Noun', 'chicken', 'Bird kept for its meat and eggs', NULL),
  ('Asante Twi', 'ɛnnɛ', 'Adverb', 'today', 'On this day', NULL),
  ('Asante Twi', 'ɔkyena', 'Adverb', 'tomorrow', 'On the day after today', NULL),
  ('Asante Twi', 'ɛnnora', 'Adverb', 'yesterday', 'On the day before today', NULL),
  ('Asante Twi', 'baako', 'Other', 'one', 'The number 1', NULL),
  ('Asante Twi', 'mmienu', 'Other', 'two', 'The number 2', NULL),
  ('Asante Twi', 'mmiɛnsa', 'Other', 'three', 'The number 3', NULL),
  ('Asante Twi', 'ɛnan', 'Other', 'four', 'The number 4', NULL),
  ('Asante Twi', 'enum', 'Other', 'five', 'The number 5', NULL),
  ('Asante Twi', 'nsia', 'Other', 'six', 'The number 6', NULL),
  ('Asante Twi', 'nson', 'Other', 'seven', 'The number 7', NULL),
  ('Asante Twi', 'nwɔtwe', 'Other', 'eight', 'The number 8', NULL),
  ('Asante Twi', 'nkron', 'Other', 'nine', 'The number 9', NULL),
  ('Asante Twi', 'edu', 'Other', 'ten', 'The number 10', NULL),

  -- ==================== Fante ====================
  ('Fante', 'Akwaaba', 'Interjection', 'Welcome', 'Greeting for someone who has just arrived', NULL),
  ('Fante', 'Mema wo akye', 'Phrase', 'Good morning', 'Greeting used in the morning', NULL),
  ('Fante', 'Wo ho tse dɛn?', 'Phrase', 'How are you?', 'Asks how someone is doing', NULL),
  ('Fante', 'Medaase', 'Phrase', 'Thank you', 'Expresses thanks', NULL),
  ('Fante', 'Mepa wo kyɛw', 'Phrase', 'Please', 'Makes a request or reply polite', NULL),
  ('Fante', 'nyew', 'Interjection', 'yes', 'Expresses agreement', NULL),
  ('Fante', 'nsu', 'Noun', 'water', 'Clear liquid that people drink', NULL),
  ('Fante', 'edziban', 'Noun', 'food', 'What people eat', NULL),
  ('Fante', 'fie', 'Noun', 'home', 'The place where a person lives', NULL),
  ('Fante', 'ɔdɔ', 'Noun', 'love', 'Deep affection for someone', NULL),
  ('Fante', 'abofra', 'Noun', 'child', 'A young person', NULL),

  -- ==================== Ga ====================
  ('Ga', 'Atuu', 'Interjection', 'Welcome', 'Warm greeting said when embracing someone', NULL),
  ('Ga', 'Ojekoo', 'Interjection', 'Good morning', 'Greeting used in the morning', NULL),
  ('Ga', 'Oshwiee', 'Interjection', 'Good evening', 'Greeting used in the evening', NULL),
  ('Ga', 'Te oyɔɔ tɛŋŋ?', 'Phrase', 'How are you?', 'Asks how someone is doing', NULL),
  ('Ga', 'Miyɛ ojogbaŋŋ', 'Phrase', 'I am fine', 'Reply to a question about your wellbeing', NULL),
  ('Ga', 'Oyiwaladɔŋŋ', 'Phrase', 'Thank you', 'Expresses thanks', NULL),
  ('Ga', 'Ofainɛ', 'Phrase', 'Please', 'Makes a request or reply polite', NULL),
  ('Ga', 'hɛɛ', 'Interjection', 'yes', 'Expresses agreement', NULL),
  ('Ga', 'daabi', 'Interjection', 'no', 'Expresses refusal or disagreement', NULL),
  ('Ga', 'ba', 'Verb', 'come', 'To move towards the speaker', NULL),
  ('Ga', 'nu', 'Noun', 'water', 'Clear liquid that people drink', NULL),
  ('Ga', 'niyenii', 'Noun', 'food', 'What people eat', NULL),
  ('Ga', 'shia', 'Noun', 'house', 'The place where a person lives', NULL),
  ('Ga', 'shika', 'Noun', 'money', 'What is used to pay for things; also gold', NULL),
  ('Ga', 'suɔmɔ', 'Noun', 'love', 'Deep affection for someone', NULL),
  ('Ga', 'awo', 'Noun', 'mother', 'A female parent', NULL),
  ('Ga', 'ataa', 'Noun', 'father', 'A male parent', NULL),
  ('Ga', 'gbekɛ', 'Noun', 'child', 'A young person', NULL),
  ('Ga', 'gbee', 'Noun', 'dog', 'Animal kept as a pet or to guard the home', NULL),

  -- ==================== Ewe ====================
  ('Ewe', 'Woezɔ', 'Interjection', 'Welcome', 'Greeting for someone who has just arrived', NULL),
  ('Ewe', 'Ŋdi', 'Interjection', 'Good morning', 'Greeting used in the morning', NULL),
  ('Ewe', 'Ŋdɔ', 'Interjection', 'Good afternoon', 'Greeting used in the afternoon', NULL),
  ('Ewe', 'Fiẽ', 'Interjection', 'Good evening', 'Greeting used in the evening', NULL),
  ('Ewe', 'Akpe', 'Interjection', 'Thank you', 'Expresses thanks', NULL),
  ('Ewe', 'Meɖe kuku', 'Phrase', 'Please', 'Makes a request or reply polite', NULL),
  ('Ewe', 'Hede nyuie', 'Phrase', 'Goodbye', 'Said to someone who is leaving', NULL),
  ('Ewe', 'ɛ̃', 'Interjection', 'yes', 'Expresses agreement', NULL),
  ('Ewe', 'ao', 'Interjection', 'no', 'Expresses refusal or disagreement', NULL),
  ('Ewe', 'va', 'Verb', 'come', 'To move towards the speaker', NULL),
  ('Ewe', 'yi', 'Verb', 'go', 'To move from one place to another', NULL),
  ('Ewe', 'tsi', 'Noun', 'water', 'Clear liquid that people drink', NULL),
  ('Ewe', 'nuɖuɖu', 'Noun', 'food', 'What people eat', NULL),
  ('Ewe', 'aƒe', 'Noun', 'home', 'The place where a person lives', NULL),
  ('Ewe', 'ga', 'Noun', 'money', 'What is used to pay for things', NULL),
  ('Ewe', 'lɔlɔ̃', 'Noun', 'love', 'Deep affection for someone', NULL),
  ('Ewe', 'dada', 'Noun', 'mother', 'A female parent', NULL),
  ('Ewe', 'fofo', 'Noun', 'father', 'A male parent', NULL),
  ('Ewe', 'ɖevi', 'Noun', 'child', 'A young person', NULL),
  ('Ewe', 'avu', 'Noun', 'dog', 'Animal kept as a pet or to guard the home', NULL),
  ('Ewe', 'dadi', 'Noun', 'cat', 'Small animal kept as a pet and to catch mice', NULL),
  ('Ewe', 'koklo', 'Noun', 'chicken', 'Bird kept for its meat and eggs', NULL),
  ('Ewe', 'Mawu', 'Noun', 'God', 'The supreme being', NULL),

  -- ==================== Dagbani ====================
  ('Dagbani', 'Maraaba', 'Interjection', 'Welcome', 'Greeting for someone who has just arrived', NULL),
  ('Dagbani', 'Dasiba', 'Interjection', 'Good morning', 'Greeting used in the morning', NULL),
  ('Dagbani', 'Antire', 'Interjection', 'Good afternoon', 'Greeting used in the afternoon', NULL),
  ('Dagbani', 'Aninwula', 'Interjection', 'Good evening', 'Greeting used in the evening', NULL),
  ('Dagbani', 'kom', 'Noun', 'water', 'Clear liquid that people drink', NULL),
  ('Dagbani', 'bindirigu', 'Noun', 'food', 'What people eat', NULL),
  ('Dagbani', 'yili', 'Noun', 'house', 'The place where a person lives', NULL),
  ('Dagbani', 'ma', 'Noun', 'mother', 'A female parent', NULL),
  ('Dagbani', 'ba', 'Noun', 'father', 'A male parent', NULL),
  ('Dagbani', 'bia', 'Noun', 'child', 'A young person', NULL),
  ('Dagbani', 'naa', 'Noun', 'chief', 'Traditional ruler of a community', NULL),
  ('Dagbani', 'Naawuni', 'Noun', 'God', 'The supreme being', NULL),

  -- ==================== Hausa ====================
  ('Hausa', 'Barka da zuwa', 'Phrase', 'Welcome', 'Greeting for someone who has just arrived', NULL),
  ('Hausa', 'Sannu', 'Interjection', 'Hello', 'General greeting', NULL),
  ('Hausa', 'Ina kwana?', 'Phrase', 'Good morning', 'Morning greeting that asks how the person slept', NULL),
  ('Hausa', 'Lafiya lau', 'Phrase', 'I am fine', 'Reply to a greeting about your wellbeing', NULL),
  ('Hausa', 'Na gode', 'Phrase', 'Thank you', 'Expresses thanks', NULL),
  ('Hausa', 'Don Allah', 'Phrase', 'Please', 'Makes a request polite', NULL),
  ('Hausa', 'Sai an jima', 'Phrase', 'See you later', 'Said when parting for a short time', NULL),
  ('Hausa', 'a''a', 'Interjection', 'no', 'Expresses refusal or disagreement', NULL),
  ('Hausa', 'ruwa', 'Noun', 'water', 'Clear liquid that people drink', NULL),
  ('Hausa', 'abinci', 'Noun', 'food', 'What people eat', NULL),
  ('Hausa', 'nama', 'Noun', 'meat', 'Animal flesh eaten as food', NULL),
  ('Hausa', 'gida', 'Noun', 'house', 'The place where a person lives', NULL),
  ('Hausa', 'kuɗi', 'Noun', 'money', 'What is used to pay for things', NULL),
  ('Hausa', 'kasuwa', 'Noun', 'market', 'Place where goods are bought and sold', NULL),
  ('Hausa', 'uwa', 'Noun', 'mother', 'A female parent', NULL),
  ('Hausa', 'uba', 'Noun', 'father', 'A male parent', NULL),

  -- ==================== Ghanaian Pidgin English ====================
  ('Ghanaian Pidgin English', 'How far?', 'Phrase', 'What''s up?', 'Informal greeting that asks how things are going', NULL),
  ('Ghanaian Pidgin English', 'I dey', 'Phrase', 'I am fine', 'Reply to a greeting about your wellbeing', NULL),
  ('Ghanaian Pidgin English', 'Make we go', 'Phrase', 'Let''s go', 'Suggests leaving together', NULL),
  ('Ghanaian Pidgin English', 'small small', 'Adverb', 'little by little', 'Slowly or gradually', NULL),
  ('Ghanaian Pidgin English', 'chale', 'Noun', 'friend', 'Informal way to address a friend', 'Chale, how far?'),
  ('Ghanaian Pidgin English', 'chop', 'Verb', 'eat', 'To have a meal', 'I wan chop.'),
  ('Ghanaian Pidgin English', 'wahala', 'Noun', 'trouble', 'A problem or difficulty', NULL),
  ('Ghanaian Pidgin English', 'trotro', 'Noun', 'minibus', 'Shared minibus used for public transport', NULL);

-- Stop rather than silently skip words whose language is missing
DO $$
DECLARE
  v_missing text;
BEGIN
  SELECT string_agg(DISTINCT s.language, ', ') INTO v_missing
  FROM seed_word s
  WHERE NOT EXISTS (SELECT 1 FROM language l WHERE LOWER(l."Name") = LOWER(s.language));

  IF v_missing IS NOT NULL THEN
    RAISE EXCEPTION 'Run languages.sql first. Missing languages: %', v_missing;
  END IF;
END $$;

INSERT INTO dictionary ("Word", "Definition", "Translation", "Part_Of_Speech", "Example", "Language_Id", "Status", "CreatedBy")
SELECT s.word, s.definition, s.translation, s.part_of_speech, s.example, l."Language_Id", 'Active', 'seed'
FROM seed_word s
JOIN language l ON LOWER(l."Name") = LOWER(s.language)
WHERE NOT EXISTS (
  SELECT 1 FROM dictionary d
  WHERE d."Language_Id" = l."Language_Id"
    AND LOWER(d."Word") = LOWER(s.word)
    AND d."Part_Of_Speech" = s.part_of_speech
    AND (LOWER(d."Translation") = LOWER(s.translation) OR LOWER(d."Definition") = LOWER(s.definition))
);

COMMIT;
