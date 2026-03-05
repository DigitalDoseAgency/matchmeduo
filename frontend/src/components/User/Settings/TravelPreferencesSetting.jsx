import React, { useState } from "react";
import useUserStore from "@stores/user-store";
import axios from "axios";
import { API_PATHS } from "@utils/config";

const TravelPreferencesSetting = () => {
  const { user, updateUser, accessToken } = useUserStore();
  const [selectedInterests, setSelectedInterests] = useState(
    user.interests || [],
  );
  const [selectedLanguages, setSelectedLanguages] = useState(
    user.languages || [],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const savePreferences = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const response = await axios.patch(
        API_PATHS.USER.UPDATE_TRAVELPREFERNCE,
        {
          interests: selectedInterests,
          languages: selectedLanguages,
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      updateUser(response.data.data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const interests = [
    "Beach",
    "Mountains",
    "Adventure",
    "Luxury",
    "Group",
    "Backpacking",
    "Photography",
    "Nature lover",
    "Solo",
    "Local",
    "Monuments",
  ];

  const languages = [
    "French",
    "English",
    "Hindi",
    "Tamil",
    "Telegu",
    "Gujarati",
    "Marwadi",
    "Marathi",
    "Chinese",
    "Japanese",
    "Urdu",
    "German",
  ];

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  };

  const toggleLanguage = (language) => {
    setSelectedLanguages((prev) =>
      prev.includes(language)
        ? prev.filter((l) => l !== language)
        : [...prev, language],
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 w-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-800">
          Travel Preferences
        </h2>
        <p className="text-xs sm:text-sm text-accent mt-1">
          Set your default travel interests and preferences
        </p>
        {error && (
          <div className="mt-2 text-xs sm:text-sm text-red-600">{error}</div>
        )}
        {success && (
          <div className="mt-2 text-xs sm:text-sm text-green-600">
            Preferences saved successfully!
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 pt-6 space-y-6">
        {/* Travel Interests */}
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-3">
            Travel Interests
          </h3>
          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => (
              <button
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  selectedInterests.includes(interest)
                    ? "bg-accent text-white"
                    : "bg-white text-accent border border-teal-600 hover:bg-teal-50"
                }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        {/* Language Preferences */}
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-3">
            Language Preferences
          </h3>
          <div className="flex flex-wrap gap-2">
            {languages.map((language) => (
              <button
                key={language}
                onClick={() => toggleLanguage(language)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  selectedLanguages.includes(language)
                    ? "bg-accent text-white"
                    : "bg-white text-accent border border-teal-600 hover:bg-teal-50"
                }`}
              >
                {language}
              </button>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button
            onClick={savePreferences}
            disabled={saving}
            className="px-6 py-2 bg-accent text-white rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TravelPreferencesSetting;
